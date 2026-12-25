"use client";

import { useEffect, useId, useRef, useState } from "react";
import { FontPicker } from "@/components/FontPicker";
import { ThemePicker } from "@/components/ThemePicker";
import { BingoFontId } from "@/lib/fonts";
import { getFocusableElements, trapTabKey } from "@/lib/keyboard";
import { BingoThemeId } from "@/lib/themes";

type SettingsMenuProps = {
  theme: BingoThemeId;
  font: BingoFontId;
  onThemeChange: (theme: BingoThemeId) => void;
  onFontChange: (font: BingoFontId) => void;
  onEnterPresentation?: () => void;
};

export function SettingsMenu({
  theme,
  font,
  onThemeChange,
  onFontChange,
  onEnterPresentation,
}: SettingsMenuProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const previouslyFocused = useRef<HTMLElement | null>(null);
  const panelId = useId();

  useEffect(() => {
    if (!open) return;

    previouslyFocused.current = document.activeElement as HTMLElement | null;
    const panel = panelRef.current;
    if (panel) {
      getFocusableElements(panel)[0]?.focus();
    }

    const onPointerDown = (event: MouseEvent | TouchEvent) => {
      const target = event.target as Node | null;
      if (!target || !rootRef.current?.contains(target)) {
        setOpen(false);
      }
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpen(false);
        return;
      }

      if (panelRef.current) {
        trapTabKey(event, panelRef.current, document.activeElement);
      }
    };

    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("touchstart", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("touchstart", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
      previouslyFocused.current?.focus?.();
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        className="bingo-btn bingo-btn-ghost size-10 p-0"
        aria-label="Abrir configurações"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((prev) => !prev)}
      >
        <svg
          viewBox="0 0 24 24"
          className="size-5"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden
        >
          <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
          <circle cx="12" cy="12" r="3" />
        </svg>
      </button>

      {open && (
        <div
          ref={panelRef}
          id={panelId}
          role="dialog"
          aria-modal="true"
          aria-label="Configurações"
          className="bingo-panel absolute right-0 top-[calc(100%+0.5rem)] z-40 max-h-[min(34rem,calc(100svh-5rem))] w-[min(21.5rem,calc(100vw-2rem))] overflow-y-auto rounded-2xl p-4 shadow-xl"
        >
          <div className="space-y-4">
            <p className="text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-[var(--ink-soft)]">
              Personalização
            </p>
            <ThemePicker
              value={theme}
              onChange={(next) => {
                onThemeChange(next);
              }}
            />
            <FontPicker
              value={font}
              onChange={(next) => {
                onFontChange(next);
              }}
            />
            {onEnterPresentation && (
              <button
                type="button"
                className="bingo-btn bingo-btn-secondary w-full px-3 py-2.5 text-sm"
                onClick={() => {
                  setOpen(false);
                  onEnterPresentation();
                }}
              >
                Modo apresentação
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
