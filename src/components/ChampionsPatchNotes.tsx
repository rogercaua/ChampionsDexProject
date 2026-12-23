import { ExternalLink, X } from "lucide-react";
import {
  CHAMPIONS_PATCH_NOTES,
  CHAMPIONS_SEREBII_URL,
} from "../data/championsDexData";
import type { Language } from "../i18n/translations";

interface ChampionsPatchNotesProps {
  lang: Language;
  onClose: () => void;
}

const COPY: Record<
  Language,
  {
    title: string;
    subtitle: string;
    source: string;
    close: string;
  }
> = {
  pt: {
    title: "Notas do Patch — Pokémon Champions",
    subtitle: "Resumo cronológico das atualizações oficiais da versão 1.3.0 até 1.1.0.",
    source: "Ver página oficial no Serebii",
    close: "Fechar notas",
  },
  en: {
    title: "Patch Notes — Pokémon Champions",
    subtitle: "Chronological summary of official updates from version 1.3.0 down to 1.1.0.",
    source: "View official page on Serebii",
    close: "Close notes",
  },
  es: {
    title: "Notas del Parche — Pokémon Champions",
    subtitle: "Resumen cronológico de actualizaciones oficiales de la versión 1.3.0 a la 1.1.0.",
    source: "Ver página oficial en Serebii",
    close: "Cerrar notas",
  },
  ja: {
    title: "パッチノート — Pokémon Champions",
    subtitle: "公式アップデート（Ver.1.3.0〜1.1.0）の変更履歴まとめ。",
    source: "Serebii公式ページを見る",
    close: "閉じる",
  },
};

export function ChampionsPatchNotes({
  lang,
  onClose,
}: ChampionsPatchNotesProps) {
  const c = COPY[lang];

  return (
    <div className="rounded-2xl bg-[#0c0c12] border border-[#242430] p-5 sm:p-6 flex flex-col gap-5 mb-6 animate-modal-pop">
      <div className="flex items-start justify-between gap-4 border-b border-[#1c1c26] pb-4">
        <div>
          <h2 className="font-[var(--font-display)] text-lg font-bold text-white">
            {c.title}
          </h2>
          <p className="text-xs text-zinc-400 mt-1">{c.subtitle}</p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <a
            href={CHAMPIONS_SEREBII_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="h-8 px-3 rounded-lg border border-[#282836] bg-[#14141d] text-xs font-medium text-zinc-200 hover:text-white hover:border-zinc-400 inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
          >
            <span>{c.source}</span>
            <ExternalLink className="w-3 h-3" />
          </a>
          <button
            type="button"
            onClick={onClose}
            aria-label={c.close}
            className="w-8 h-8 rounded-lg border border-[#282836] flex items-center justify-center text-zinc-400 hover:text-white hover:border-zinc-400 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {CHAMPIONS_PATCH_NOTES.map((block) => (
          <div
            key={block.version}
            className="flex flex-col gap-3"
          >
            <div className="flex items-baseline justify-between gap-2 pb-2 border-b border-[#1a1a23]">
              <span className="font-[var(--font-display)] text-base font-semibold text-white">
                v{block.version}
              </span>
              <span className="font-[var(--font-mono)] text-[11px] text-zinc-400">
                {block.regulation}
              </span>
            </div>
            <div className="text-[11px] text-zinc-500">{block.date[lang]}</div>
            <ul className="flex flex-col gap-2 text-xs text-zinc-300 leading-relaxed list-disc pl-4">
              {block.highlights[lang].map((line, i) => (
                <li key={i}>{line}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
