"""
Reads the Pokédex entries aloud: data/voice/entries.json → .voice/out/rotom/<id>.mp3

    .voice/venv/Scripts/python scripts/voice/generate.py

Speech is slow to make, so the raw recording is kept in .voice/raw. Files already
made from the same text are skipped: after fixing a name, only that one is made
again. The model lives in .voice/models (see README); ffmpeg must be on the PATH.
The app adds the effects of a small device while playing (src/lib/voice/effects.ts).
"""

import argparse
import hashlib
import json
import multiprocessing
import os
import queue
import re
import subprocess
import time
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[2]
MODELS = ROOT / ".voice" / "models"
RAW = ROOT / ".voice" / "raw"

SPEAKER = {"engine": "kokoro", "name": "pf_dora", "speed": 1.0}
# `pitch` is the usual pitch in Hz, `melody` how much it goes up and down (1 = as
# recorded) and `throat` the size of the speaker (above 1 sounds smaller, like a cartoon).
SHAPE = {"pitch": 268, "melody": 1.25, "throat": 1.2}

SILENCE = 0.012  # quieter than this is silence at the ends
EDGE = 0.06  # seconds of silence kept at each end
LEVEL = 0.1  # loudness (RMS of the spoken part), so no entry is louder than another
PEAK = 0.89


def load_engine(threads):
    """Returns text → (samples, rate)."""
    import onnxruntime
    from kokoro_onnx import Kokoro

    options = onnxruntime.SessionOptions()
    options.intra_op_num_threads = threads
    session = onnxruntime.InferenceSession(
        str(MODELS / "kokoro-v1.0.onnx"), options, providers=["CPUExecutionProvider"]
    )
    kokoro = Kokoro.from_session(session, str(MODELS / "voices-v1.0.bin"))
    return lambda text: kokoro.create(
        text, voice=SPEAKER["name"], speed=SPEAKER["speed"], lang="pt-br"
    )


def reshape(samples, rate):
    """Changes pitch, melody and throat size, keeping the pace."""
    import parselmouth
    from parselmouth.praat import call

    sound = parselmouth.Sound(np.asarray(samples, dtype=np.float64), rate)
    result = call(
        sound,
        "Change gender",
        70,  # lowest and highest pitch to look for
        420,
        SHAPE["throat"],
        SHAPE["pitch"],
        SHAPE["melody"],
        1,  # duration
    )
    return result.values[0].astype(np.float32)


def polish(samples, rate):
    """Trims silent ends, evens out the loudness and softens the edges."""
    samples = np.asarray(samples, dtype=np.float32)
    loud = np.flatnonzero(np.abs(samples) > SILENCE)
    if loud.size == 0:
        raise ValueError("silent audio")
    edge = int(EDGE * rate)
    samples = samples[max(0, loud[0] - edge) : loud[-1] + edge]
    spoken = samples[np.abs(samples) > SILENCE]
    samples = samples * (LEVEL / np.sqrt(np.mean(spoken**2)))
    peak = np.abs(samples).max()
    if peak > PEAK:
        # Rounds off the few peaks that would clip instead of lowering everything.
        samples = np.tanh(samples / PEAK) * PEAK
    fade = np.linspace(0, 1, int(0.012 * rate), dtype=np.float32)
    samples[: fade.size] *= fade
    samples[-fade.size :] *= fade[::-1]
    return samples


def write_mp3(path, samples, rate):
    partial = path.with_suffix(".part")
    subprocess.run(
        ["ffmpeg", "-y", "-loglevel", "error", "-f", "f32le", "-ar", str(rate), "-ac", "1"]
        + ["-i", "pipe:0", "-map_metadata", "-1", "-ar", "24000", "-b:a", "40k", "-f", "mp3"]
        + [str(partial)],
        input=samples.astype("<f4").tobytes(),
        check=True,
    )
    partial.replace(path)


def signature(*parts):
    return hashlib.sha1(json.dumps(parts, sort_keys=True).encode()).hexdigest()[:12]


def spoken_text(entry):
    """`say` spells the name the way it sounds; the caption keeps the real one."""
    text = entry["text"]
    if entry.get("say"):
        text = re.sub(re.escape(entry["name"]), entry["say"], text)
    # Before a comma, the voice reads the conjunction "e" as "é".
    return re.sub(r"\be, ", "e ", text)


def record(speak, text, raw):
    """Raw speech, from disk when this text was already read."""
    if raw.exists():
        saved = np.load(raw)
        return saved["samples"].astype(np.float32) / 32767, int(saved["rate"])
    samples, rate = speak(text)
    raw.parent.mkdir(parents=True, exist_ok=True)
    np.savez_compressed(raw, samples=(np.clip(samples, -1, 1) * 32767).astype(np.int16), rate=rate)
    return samples, rate


def work(jobs, out, threads):
    if os.name == "nt":
        import ctypes

        # Below normal priority: the computer stays usable meanwhile.
        this_process = ctypes.c_void_p(-1)
        ctypes.windll.kernel32.SetPriorityClass(this_process, 0x4000)
    engine = None

    def speak(text):
        nonlocal engine
        engine = engine or load_engine(threads)
        return engine(text)

    while True:
        try:
            species, text = jobs.get(timeout=1)
        except queue.Empty:
            return
        started = time.time()
        try:
            raw = RAW / f"{species}-{signature(text, SPEAKER)}.npz"
            samples, rate = record(speak, text, raw)
            samples = polish(reshape(samples, rate), rate)
            write_mp3(out / f"{species}.mp3", samples, rate)
        except Exception as error:
            print(f"{species} FAILED {error!r}", flush=True)
            continue
        (out / f"{species}.sig").write_text(signature(text, SPEAKER, SHAPE))
        length = len(samples) / rate
        print(f"{species} {length:.1f}s in {time.time() - started:.1f}s", flush=True)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--entries", type=Path, default=ROOT / "data" / "voice" / "entries.json")
    parser.add_argument("--out", type=Path, default=ROOT / ".voice" / "out" / "rotom")
    parser.add_argument("--processes", type=int, default=4)
    parser.add_argument("--threads", type=int, default=2)
    args = parser.parse_args()

    args.out.mkdir(parents=True, exist_ok=True)
    entries = json.loads(args.entries.read_text(encoding="utf-8"))

    jobs = multiprocessing.Queue()
    pending = 0
    for species, entry in entries.items():
        text = spoken_text(entry)
        made = args.out / f"{species}.sig"
        if made.exists() and made.read_text() == signature(text, SPEAKER, SHAPE):
            continue
        jobs.put((species, text))
        pending += 1
    print(f"{pending} of {len(entries)} to make", flush=True)
    if pending == 0:
        return

    workers = [
        multiprocessing.Process(target=work, args=(jobs, args.out, args.threads))
        for _ in range(min(args.processes, pending))
    ]
    for worker in workers:
        worker.start()
    for worker in workers:
        worker.join()


if __name__ == "__main__":
    main()
