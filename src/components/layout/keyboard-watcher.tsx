"use client";

import { useEffect } from "react";
import { isTextField, takesKeyboardRoom } from "@/lib/keyboard";

/**
 * Marks <html> with `data-keyboard` while the on-screen keyboard is open, so
 * the dock can leave (globals.css). Focus alone doesn't tell: Android's back
 * button closes the keyboard and leaves the field focused.
 */
export function KeyboardWatcher() {
  useEffect(() => {
    const viewport = window.visualViewport;
    if (!viewport) return;
    const root = document.documentElement;
    /** Tallest the screen has been at this width: rotating it starts over. */
    let full = { width: 0, height: 0 };

    const update = () => {
      const width = Math.round(viewport.width * viewport.scale);
      const height = viewport.height * viewport.scale;
      if (width !== full.width) full = { width, height };
      else if (height > full.height) full.height = height;
      root.toggleAttribute(
        "data-keyboard",
        isTextField(document.activeElement) && takesKeyboardRoom(full.height, height),
      );
    };

    update();
    viewport.addEventListener("resize", update);
    document.addEventListener("focusin", update);
    document.addEventListener("focusout", update);
    return () => {
      viewport.removeEventListener("resize", update);
      document.removeEventListener("focusin", update);
      document.removeEventListener("focusout", update);
      root.removeAttribute("data-keyboard");
    };
  }, []);

  return null;
}
