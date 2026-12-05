import { describe, expect, it } from "vitest";
import { canStartPointerDrag } from "@/hooks/usePointerDragDrop";

describe("pointer drag input policy", () => {
  it("keeps touch on tap-to-select instead of direct manipulation", () => {
    expect(canStartPointerDrag("touch")).toBe(false);
  });

  it("preserves direct manipulation for mouse and pen", () => {
    expect(canStartPointerDrag("mouse")).toBe(true);
    expect(canStartPointerDrag("pen")).toBe(true);
  });
});
