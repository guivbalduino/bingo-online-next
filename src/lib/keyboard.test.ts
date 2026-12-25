import { describe, expect, it, vi } from "vitest";
import {
  isActivatableKeyboardTarget,
  isInsideDialog,
  trapTabKey,
} from "./keyboard";

function fakeTarget(matches: boolean) {
  return {
    closest: () => (matches ? {} : null),
  } as unknown as EventTarget;
}

describe("isActivatableKeyboardTarget", () => {
  it("ignores missing or non-element targets", () => {
    expect(isActivatableKeyboardTarget(null)).toBe(false);
    expect(isActivatableKeyboardTarget({} as EventTarget)).toBe(false);
  });

  it("lets page-level shortcuts run when nothing activatable is focused", () => {
    expect(isActivatableKeyboardTarget(fakeTarget(false))).toBe(false);
  });

  it("blocks draw shortcuts when a control is focused", () => {
    expect(isActivatableKeyboardTarget(fakeTarget(true))).toBe(true);
  });
});

describe("isInsideDialog", () => {
  it("detects focus inside an open dialog", () => {
    expect(isInsideDialog(fakeTarget(true))).toBe(true);
    expect(isInsideDialog(fakeTarget(false))).toBe(false);
    expect(isInsideDialog(null)).toBe(false);
  });
});

describe("trapTabKey", () => {
  it("cycles from the last control back to the first", () => {
    const first = { focus: vi.fn() } as unknown as HTMLElement;
    const last = { focus: vi.fn() } as unknown as HTMLElement;
    const container = {
      contains: (node: Node | null) => node === first || node === last,
      querySelectorAll: () => [first, last],
    };
    const preventDefault = vi.fn();

    trapTabKey({ key: "Tab", shiftKey: false, preventDefault }, container, last);

    expect(preventDefault).toHaveBeenCalledOnce();
    expect(first.focus).toHaveBeenCalledOnce();
  });
});
