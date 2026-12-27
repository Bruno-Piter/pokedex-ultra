"use client";

import { SOUND_KEY } from "@/lib/launch";
import { createStoredChoice } from "@/lib/stored-choice";

export type SoundMode = "on" | "off";

/** Opening sounds. The script in lib/launch.ts reads the same key. */
export const useSound = createStoredChoice<SoundMode>(SOUND_KEY, ["on", "off"], "on");
