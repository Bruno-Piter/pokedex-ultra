import { describe, expect, it } from "vitest";
import { isTextField, takesKeyboardRoom } from "@/lib/keyboard";

const field = (tagName: string, type?: string) =>
  ({ tagName, getAttribute: () => type ?? null }) as unknown as Element;

describe("on-screen keyboard", () => {
  it("knows the fields that open it", () => {
    expect(isTextField(field("INPUT"))).toBe(true);
    expect(isTextField(field("INPUT", "search"))).toBe(true);
    expect(isTextField(field("TEXTAREA"))).toBe(true);
    expect(isTextField(field("INPUT", "range"))).toBe(false);
    expect(isTextField(field("BUTTON"))).toBe(false);
    expect(isTextField(null)).toBe(false);
  });

  it("isn't fooled by the browser bars", () => {
    expect(takesKeyboardRoom(780, 780)).toBe(false);
    expect(takesKeyboardRoom(780, 724)).toBe(false);
    expect(takesKeyboardRoom(780, 470)).toBe(true);
  });
});
