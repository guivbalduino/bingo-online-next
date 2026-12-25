import { BingoFontId, FONT_OPTIONS } from "@/lib/fonts";

type FontPickerProps = {
  value: BingoFontId;
  onChange: (font: BingoFontId) => void;
  compact?: boolean;
};

export function FontPicker({ value, onChange, compact = false }: FontPickerProps) {
  return (
    <fieldset className={compact ? "space-y-1.5" : "space-y-2"}>
      <legend
        className={`font-semibold uppercase tracking-[0.18em] text-[var(--ink-soft)] ${
          compact ? "text-[0.62rem]" : "text-[0.68rem]"
        }`}
      >
        Fonte
      </legend>
      <div
        className="grid grid-cols-2 gap-1.5"
        role="radiogroup"
        aria-label="Fonte da interface"
      >
        {FONT_OPTIONS.map((option) => {
          const selected = option.id === value;
          return (
            <button
              key={option.id}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => onChange(option.id)}
              className={`bingo-btn flex-col gap-0.5 px-1.5 py-2 text-[0.7rem] sm:text-xs ${
                selected
                  ? "bingo-btn-secondary border-[color-mix(in_srgb,var(--call)_50%,transparent)] text-[var(--call)]"
                  : "bingo-btn-ghost"
              }`}
            >
              <span
                className="font-preview text-lg leading-none"
                data-preview={option.id}
                aria-hidden
              >
                {option.preview}
              </span>
              {option.label}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
