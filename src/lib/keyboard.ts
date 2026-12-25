const ACTIVATABLE_SELECTOR = [
  "button",
  "a[href]",
  "input",
  "textarea",
  "select",
  "summary",
  '[role="button"]',
  '[role="switch"]',
  '[role="radio"]',
  '[role="checkbox"]',
  '[role="menuitem"]',
  '[role="tab"]',
  '[role="link"]',
  '[contenteditable="true"]',
].join(", ");

type ClosestTarget = {
  closest?: (selector: string) => unknown;
};

/** True when Espaço/Enter devem acionar o controle focado, em vez de sortear. */
export function isActivatableKeyboardTarget(target: EventTarget | null): boolean {
  if (!target || typeof target !== "object") return false;

  const element = target as ClosestTarget;
  if (typeof element.closest !== "function") return false;

  return Boolean(element.closest(ACTIVATABLE_SELECTOR));
}

/** True quando o foco está dentro de um diálogo aberto. */
export function isInsideDialog(target: EventTarget | null): boolean {
  if (!target || typeof target !== "object") return false;

  const element = target as ClosestTarget;
  if (typeof element.closest !== "function") return false;

  return Boolean(element.closest('[role="dialog"]'));
}

export const FOCUSABLE_SELECTOR = [
  "button:not(:disabled)",
  "a[href]",
  "input:not(:disabled)",
  "textarea:not(:disabled)",
  "select:not(:disabled)",
  '[tabindex]:not([tabindex="-1"])',
].join(", ");

type FocusableElement = {
  focus: () => void;
};

type FocusQuery = {
  querySelectorAll: (selector: string) => ArrayLike<FocusableElement>;
};

type FocusContainer = FocusQuery & {
  contains: (node: Node | null) => boolean;
};

export function getFocusableElements(container: FocusQuery): FocusableElement[] {
  return Array.from(container.querySelectorAll(FOCUSABLE_SELECTOR));
}

/** Mantém o Tab dentro do diálogo. */
export function trapTabKey(
  event: Pick<KeyboardEvent, "key" | "shiftKey" | "preventDefault">,
  container: FocusContainer,
  active: EventTarget | null,
): void {
  if (event.key !== "Tab") return;

  const focusable = getFocusableElements(container);
  if (focusable.length === 0) return;

  const first = focusable[0];
  const last = focusable[focusable.length - 1];

  if (!active || !container.contains(active as Node)) {
    event.preventDefault();
    (event.shiftKey ? last : first).focus();
    return;
  }

  if (event.shiftKey && (active as unknown) === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && (active as unknown) === last) {
    event.preventDefault();
    first.focus();
  }
}
