/** Inputs that don't open the on-screen keyboard. */
const WITHOUT_KEYBOARD = new Set(["checkbox", "radio", "range", "button", "submit", "file", "color"]);

export function isTextField(element: Element | null): boolean {
  if (!element) return false;
  if (element.tagName === "TEXTAREA") return true;
  return (
    element.tagName === "INPUT" &&
    !WITHOUT_KEYBOARD.has((element.getAttribute("type") ?? "text").toLowerCase())
  );
}

/** Browser bars that come and go take less room than any keyboard. */
const SMALLEST_KEYBOARD = 140;

export function takesKeyboardRoom(fullHeight: number, height: number): boolean {
  return fullHeight - height > SMALLEST_KEYBOARD;
}
