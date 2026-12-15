"use client";

import { useEffect, useId, useRef, useState } from "react";
import { ThemePicker } from "@/components/ThemePicker";
import { BingoThemeId } from "@/lib/themes";

type SettingsMenuProps = {
  theme: BingoThemeId;
  onThemeChange: (theme: BingoThemeId) => void;
  onEnterPresentation?: () => void;
};

export function SettingsMenu({
  theme,
  onThemeChange,
  onEnterPresentation,
}: SettingsMenuProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const panelId = useId();

  useEffect(() => {
    if (!open) return;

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
      }
    };

    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("touchstart", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("touchstart", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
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
          strokeWidth="1.8"
          aria-hidden
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z"
          />
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M19.4 13.5a1.7 1.7 0 0 0 .34 1.87l.04.04a2.06 2.06 0 1 1-2.91 2.91l-.04-.04a1.7 1.7 0 0 0-1.87-.34 1.7 1.7 0 0 0-1.03 1.55V19.5a2.06 2.06 0 1 1-4.12 0v-.06a1.7 1.7 0 0 0-1.12-1.55 1.7 1.7 0 0 0-1.87.34l-.04.04a2.06 2.06 0 1 1-2.91-2.91l.04-.04a1.7 1.7 0 0 0 .34-1.87 1.7 1.7 0 0 0-1.55-1.03H4.5a2.06 2.06 0 1 1 0-4.12h.06a1.7 1.7 0 0 0 1.55-1.12 1.7 1.7 0 0 0-.34-1.87l-.04-.04a2.06 2.06 0 1 1 2.91-2.91l.04.04a1.7 1.7 0 0 0 1.87.34h.01A1.7 1.7 0 0 0 11.7 4.56V4.5a2.06 2.06 0 1 1 4.12 0v.06a1.7 1.7 0 0 0 1.03 1.55 1.7 1.7 0 0 0 1.87-.34l.04-.04a2.06 2.06 0 1 1 2.91 2.91l-.04.04a1.7 1.7 0 0 0-.34 1.87v.01a1.7 1.7 0 0 0 1.55 1.03h.06a2.06 2.06 0 1 1 0 4.12h-.06a1.7 1.7 0 0 0-1.55 1.03Z"
          />
        </svg>
      </button>

      {open && (
        <div
          id={panelId}
          role="dialog"
          aria-label="Configurações"
          className="bingo-panel absolute right-0 top-[calc(100%+0.5rem)] z-40 w-[min(18.5rem,calc(100vw-2rem))] rounded-2xl p-4 shadow-xl"
        >
          <div className="space-y-4">
            <ThemePicker
              value={theme}
              onChange={(next) => {
                onThemeChange(next);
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
