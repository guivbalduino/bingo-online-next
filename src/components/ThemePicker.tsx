import { BingoThemeId, THEME_GROUPS } from "@/lib/themes";

type ThemePickerProps = {
  value: BingoThemeId;
  onChange: (theme: BingoThemeId) => void;
  compact?: boolean;
};

export function ThemePicker({ value, onChange, compact = false }: ThemePickerProps) {
  return (
    <fieldset className={compact ? "space-y-1.5" : "space-y-2"}>
      <legend
        className={`font-semibold uppercase tracking-[0.18em] text-[var(--ink-soft)] ${
          compact ? "text-[0.62rem]" : "text-[0.68rem]"
        }`}
      >
        Tema
      </legend>
      <div className="space-y-2.5" role="radiogroup" aria-label="Tema visual">
        {THEME_GROUPS.map((group) => (
          <div key={group.id} className="space-y-1.5">
            <p className="text-[0.62rem] font-semibold uppercase tracking-[0.16em] text-[var(--ink-soft)]">
              {group.label}
            </p>
            <div className="grid grid-cols-3 gap-1.5">
              {group.themes.map((option) => {
                const selected = option.id === value;
                return (
                  <button
                    key={option.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => onChange(option.id)}
                    className={`bingo-btn px-1.5 py-2 text-[0.7rem] sm:text-xs ${
                      selected
                        ? "bingo-btn-secondary border-[color-mix(in_srgb,var(--call)_50%,transparent)] text-[var(--call)]"
                        : "bingo-btn-ghost"
                    }`}
                  >
                    <span className="theme-swatch" data-swatch={option.id} aria-hidden />
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </fieldset>
  );
}
