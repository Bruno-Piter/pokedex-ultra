/** Always the newest version of the Android app. Each release on GitHub needs this file. */
export const APK_URL =
  "https://github.com/Bruno-Piter/pokedex-ultra/releases/latest/download/pokedex-ultra.apk";

/** Version 1.0 of the Android app can't save or open files, and nothing would happen. */
export function needsNewApk(): boolean {
  const app = window.PokedexUltraApp;
  return app !== undefined && typeof app.saveFile !== "function";
}

export type SaveResult = "saved" | "cancelled" | "failed";

/** Saves a text file: the Android app asks where, a browser downloads it. */
export function saveFile(name: string, text: string): Promise<SaveResult> {
  const app = window.PokedexUltraApp;
  if (app?.saveFile) {
    return new Promise((resolve) => {
      const onSaved = (event: Event) => resolve((event as CustomEvent<SaveResult>).detail);
      window.addEventListener("filesaved", onSaved, { once: true });
      app.saveFile?.(name, text);
    });
  }
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([text], { type: "application/json" }));
  link.download = name;
  link.click();
  // The download may still be reading it.
  setTimeout(() => URL.revokeObjectURL(link.href), 60_000);
  return Promise.resolve("saved");
}

/** Asks for a file. Never resolves when the user gives up. */
export function pickFile(): Promise<File> {
  return new Promise((resolve) => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".json,application/json";
    input.hidden = true;
    const finish = () => {
      input.remove();
      const file = input.files?.[0];
      if (file) resolve(file);
    };
    input.addEventListener("change", finish);
    input.addEventListener("cancel", finish);
    // Safari ignores an input that isn't in the page.
    document.body.append(input);
    input.click();
  });
}
