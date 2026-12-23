import { useEffect, useRef, useState } from "react";
import { Check, Globe } from "lucide-react";
import {
  LANGUAGE_OPTIONS,
  type Language,
} from "../i18n/translations";

interface LanguageSelectorProps {
  value: Language;
  onChange: (lang: Language) => void;
}

export function LanguageSelector({ value, onChange }: LanguageSelectorProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const current =
    LANGUAGE_OPTIONS.find((opt) => opt.code === value) ?? LANGUAGE_OPTIONS[0];

  useEffect(() => {
    if (!open) return;

    const handleOutsideClick = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Selecionar idioma (${current.label})`}
        title={current.label}
        className={`h-9 px-2.5 rounded-full border text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
          open
            ? "border-zinc-400 bg-[#181822] text-white"
            : "border-[#262630] bg-[#0e0e13] text-zinc-300 hover:text-white hover:border-zinc-500"
        }`}
      >
        <Globe className="w-4 h-4" strokeWidth={1.9} />
        <span className="font-[var(--font-mono)] text-[11px] tracking-wide">
          {current.shortLabel}
        </span>
      </button>

      {open && (
        <div
          role="menu"
          aria-label="Idiomas disponíveis"
          className="animate-modal-pop absolute right-0 mt-2 w-40 rounded-xl bg-[#0e0e14] border border-[#262632] shadow-[0_18px_48px_rgba(0,0,0,0.82)] py-1.5 z-50"
        >
          {LANGUAGE_OPTIONS.map((option) => {
            const active = option.code === value;
            return (
              <button
                key={option.code}
                type="button"
                role="menuitemradio"
                aria-checked={active}
                onClick={() => {
                  onChange(option.code);
                  setOpen(false);
                }}
                className={`w-full px-3.5 py-2 text-left text-xs flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                  active
                    ? "text-white bg-white/8 font-medium"
                    : "text-zinc-400 hover:text-white hover:bg-white/5"
                }`}
              >
                <span className="flex items-center gap-2 whitespace-nowrap">
                  <span className="font-[var(--font-mono)] text-[10px] text-zinc-500 w-5">
                    {option.shortLabel}
                  </span>
                  <span>{option.label}</span>
                </span>
                {active && <Check className="w-3.5 h-3.5 text-white shrink-0" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
