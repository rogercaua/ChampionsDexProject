import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, CircleSlash, Package } from "lucide-react";
import { BATTLE_ITEMS, type BattleItemDef } from "../data/damageData";
import type { Language } from "../i18n/translations";
import { TypeIcon } from "./TypeIcon";

const ITEM_SPRITE_URL = (id: string) =>
  `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/${id}.png`;

function ItemIcon({ item, size = "sm" }: { item: BattleItemDef; size?: "sm" | "md" }) {
  const [failed, setFailed] = useState(false);
  const boxClass = size === "md" ? "w-5 h-5" : "w-[18px] h-[18px]";

  if (item.id === "none") {
    return (
      <span
        className={`${boxClass} shrink-0 inline-flex items-center justify-center text-zinc-500`}
        aria-hidden="true"
      >
        <CircleSlash className="w-3.5 h-3.5" />
      </span>
    );
  }

  if (failed) {
    return (
      <span
        className={`${boxClass} shrink-0 inline-flex items-center justify-center text-zinc-400`}
        aria-hidden="true"
      >
        {item.typeBoost ? (
          <TypeIcon type={item.typeBoost} className="w-4 h-4" />
        ) : (
          <Package className="w-3.5 h-3.5" />
        )}
      </span>
    );
  }

  return (
    <img
      src={ITEM_SPRITE_URL(item.id)}
      alt=""
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${boxClass} shrink-0 object-contain [image-rendering:pixelated] select-none`}
    />
  );
}

interface ItemSelectorProps {
  value: string;
  lang: Language;
  label: string;
  onChange: (itemId: string) => void;
}

export function ItemSelector({ value, lang, label, onChange }: ItemSelectorProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const selectedItem =
    BATTLE_ITEMS.find((item) => item.id === value) ?? BATTLE_ITEMS[0];

  useEffect(() => {
    if (!open) return;

    const handleOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleKey);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative">
      <label className="block text-[11px] text-zinc-500 mb-1">{label}</label>
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`${label}: ${selectedItem.name}`}
        onClick={() => setOpen((prev) => !prev)}
        className="w-full h-9 px-2.5 rounded-lg bg-[#13131a] border border-[#252531] hover:border-zinc-500 text-xs text-white focus:outline-none focus:border-zinc-400 transition-colors cursor-pointer flex items-center justify-between gap-2"
      >
        <span className="flex items-center gap-2 min-w-0">
          <ItemIcon key={selectedItem.id} item={selectedItem} size="sm" />
          <span className="truncate font-medium">{selectedItem.name}</span>
          <span className="text-zinc-500 truncate hidden sm:inline">
            — {selectedItem.shortEffect[lang]}
          </span>
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-zinc-400 shrink-0 transition-transform ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <ul
          role="listbox"
          aria-label={label}
          className="animate-modal-pop absolute left-0 right-0 sm:left-auto sm:right-0 sm:min-w-[300px] mt-1.5 max-h-72 overflow-y-auto rounded-xl bg-[#0e0e14] border border-[#2a2a36] shadow-[0_22px_54px_rgba(0,0,0,0.9)] py-1 z-50"
        >
          {BATTLE_ITEMS.map((item) => {
            const isSelected = item.id === selectedItem.id;
            return (
              <li key={item.id} role="option" aria-selected={isSelected}>
                <button
                  type="button"
                  onClick={() => {
                    onChange(item.id);
                    setOpen(false);
                  }}
                  className={`w-full px-3 py-2 text-left text-xs flex items-center justify-between gap-2.5 transition-colors cursor-pointer ${
                    isSelected
                      ? "bg-white/12 text-white"
                      : "text-zinc-200 hover:bg-white/6"
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <ItemIcon item={item} size="md" />
                    <span className="min-w-0 flex items-baseline gap-1.5 truncate">
                      <span className="font-medium shrink-0">{item.name}</span>
                      <span className="text-zinc-400 truncate text-[11px]">
                        — {item.shortEffect[lang]}
                      </span>
                    </span>
                  </span>
                  {isSelected && (
                    <Check className="w-3.5 h-3.5 text-white shrink-0" />
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
