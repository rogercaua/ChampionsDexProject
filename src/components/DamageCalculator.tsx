import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeftRight,
  ChevronDown,
  Flame,
  Plus,
  Search,
  Skull,
  Sparkles,
  Trash2,
  Trophy,
  X,
} from "lucide-react";
import {
  getChampionsAbilityOverride,
  resolveMoveForMode,
} from "../data/championsOverrides";
import {
  createDefaultBuild,
  DEFAULT_EVS,
  DEFAULT_IVS,
  NATURES,
  STAT_ORDER,
  type MoveCategory,
  type PokemonBuildConfig,
  type PokemonMoveData,
  type StatKey,
} from "../data/damageData";
import { POKEMON_TYPES, TYPE_META_MAP } from "../data/pokemonConstants";
import { TRANSLATIONS, type Language } from "../i18n/translations";
import {
  fetchMoveDetail,
  fetchPokemonDetail,
  fetchPokemonMoveNames,
  formatDexNumber,
  formatPokemonName,
} from "../services/pokeapi";
import type { PokemonDetail, PokemonSummary, PokemonTypeKey } from "../types/pokemon";
import {
  calculateDamage,
  computeAllFinalStats,
  type BattleConditions,
  type WeatherCondition,
} from "../utils/damageCalc";
import { ItemSelector } from "./ItemSelector";
import { MoveHoverPreview } from "./MoveHoverTooltip";
import { PokeballFallback } from "./PokeballFallback";
import { PokemonPickerModal } from "./PokemonPickerModal";
import { TypeIcon } from "./TypeIcon";

const SAVED_MOVES_KEY = "pokedex_prisma_saved_moves_v1";

function loadSavedMovesMap(): Record<number, PokemonMoveData[]> {
  try {
    const raw = localStorage.getItem(SAVED_MOVES_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function saveMovesMap(map: Record<number, PokemonMoveData[]>): void {
  try {
    localStorage.setItem(SAVED_MOVES_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage errors
  }
}

const CALC_COPY: Record<
  Language,
  {
    heading: string;
    subtitle: string;
    attacker: string;
    defender: string;
    swap: string;
    level: string;
    nature: string;
    item: string;
    ability: string;
    burned: string;
    poisoned: string;
    championsRules: string;
    stat: string;
    base: string;
    iv: string;
    ev: string;
    stage: string;
    final: string;
    evUsed: string;
    maxIvs: string;
    resetEvs: string;
    moves: string;
    addMove: string;
    closeAddMove: string;
    searchMove: string;
    customMove: string;
    apiMove: string;
    moveName: string;
    power: string;
    type: string;
    category: string;
    physical: string;
    special: string;
    status: string;
    add: string;
    noMovesYet: string;
    loadingMoves: string;
    selectMovePrompt: string;
    conditions: string;
    critical: string;
    weather: string;
    weatherNone: string;
    weatherSun: string;
    weatherRain: string;
    reflect: string;
    lightScreen: string;
    damageRange: string;
    remainingHp: string;
    rollsLabel: string;
    immune: string;
    superEffective: string;
    notVeryEffective: string;
    neutral: string;
    statusMoveNote: string;
    pickPokemon: string;
    neutralNature: string;
    maxMovesHint: string;
    accShort: string;
  }
> = {
  pt: {
    heading: "Calculadora de Dano",
    subtitle:
      "Simule batalhas Pokémon × Pokémon com IV, EV, Nature, Item, habilidade, clima e regras do Pokémon Champions.",
    attacker: "Atacante",
    defender: "Defensor",
    swap: "Inverter",
    level: "Nível",
    nature: "Nature",
    item: "Item",
    ability: "Habilidade",
    burned: "Queimado",
    poisoned: "Envenenado",
    championsRules: "Champions v1.3.0",
    stat: "Atributo",
    base: "Base",
    iv: "IV",
    ev: "EV",
    stage: "Est.",
    final: "Final",
    evUsed: "EVs usados",
    maxIvs: "IVs 31",
    resetEvs: "Zerar EVs",
    moves: "Golpes (Moves)",
    addMove: "Adicionar golpe",
    closeAddMove: "Fechar",
    searchMove: "Buscar golpe deste Pokémon...",
    customMove: "Personalizado",
    apiMove: "Da PokéAPI",
    moveName: "Nome do golpe",
    power: "Poder",
    type: "Tipo",
    category: "Categoria",
    physical: "Físico",
    special: "Especial",
    status: "Status",
    add: "Adicionar",
    noMovesYet: "Nenhum golpe adicionado. Clique em \"Adicionar golpe\" acima.",
    loadingMoves: "Carregando lista de golpes...",
    selectMovePrompt: "Adicione e selecione um golpe do atacante para calcular o dano.",
    conditions: "Condições",
    critical: "Crítico",
    weather: "Clima",
    weatherNone: "Sem clima",
    weatherSun: "Sol",
    weatherRain: "Chuva",
    reflect: "Reflect",
    lightScreen: "Light Screen",
    damageRange: "Dano estimado",
    remainingHp: "HP restante do defensor",
    rollsLabel: "16 variações de dano (85%–100%)",
    immune: "Imune",
    superEffective: "Super efetivo",
    notVeryEffective: "Pouco efetivo",
    neutral: "Neutro",
    statusMoveNote: "Golpe de status não causa dano direto.",
    pickPokemon: "Trocar Pokémon",
    neutralNature: "Neutro",
    maxMovesHint: "Máx. 4 golpes",
    accShort: "Prec.",
  },
  en: {
    heading: "Damage Calculator",
    subtitle:
      "Simulate Pokémon vs Pokémon battles with exact IVs, EVs, Nature, Item, Ability, weather, and Pokémon Champions rules.",
    attacker: "Attacker",
    defender: "Defender",
    swap: "Swap",
    level: "Level",
    nature: "Nature",
    item: "Item",
    ability: "Ability",
    burned: "Burned",
    poisoned: "Poisoned",
    championsRules: "Champions v1.3.0",
    stat: "Stat",
    base: "Base",
    iv: "IV",
    ev: "EV",
    stage: "Stg",
    final: "Final",
    evUsed: "EVs used",
    maxIvs: "31 IVs",
    resetEvs: "Reset EVs",
    moves: "Moves",
    addMove: "Add move",
    closeAddMove: "Close",
    searchMove: "Search this Pokémon's moves...",
    customMove: "Custom",
    apiMove: "From PokéAPI",
    moveName: "Move name",
    power: "Power",
    type: "Type",
    category: "Category",
    physical: "Physical",
    special: "Special",
    status: "Status",
    add: "Add",
    noMovesYet: "No moves added yet. Click \"Add move\" above.",
    loadingMoves: "Loading move list...",
    selectMovePrompt: "Add and select an attacker move to calculate damage.",
    conditions: "Conditions",
    critical: "Critical",
    weather: "Weather",
    weatherNone: "Clear",
    weatherSun: "Sun",
    weatherRain: "Rain",
    reflect: "Reflect",
    lightScreen: "Light Screen",
    damageRange: "Estimated damage",
    remainingHp: "Defender remaining HP",
    rollsLabel: "16 damage rolls (85%–100%)",
    immune: "Immune",
    superEffective: "Super effective",
    notVeryEffective: "Not very effective",
    neutral: "Neutral",
    statusMoveNote: "Status moves deal no direct damage.",
    pickPokemon: "Change Pokémon",
    neutralNature: "Neutral",
    maxMovesHint: "Max 4 moves",
    accShort: "Acc.",
  },
  es: {
    heading: "Calculadora de Daño",
    subtitle:
      "Simula combates Pokémon vs Pokémon con IV, EV, Naturaleza, Objeto, Habilidad, clima y reglas de Pokémon Champions.",
    attacker: "Atacante",
    defender: "Defensor",
    swap: "Invertir",
    level: "Nivel",
    nature: "Naturaleza",
    item: "Objeto",
    ability: "Habilidad",
    burned: "Quemado",
    poisoned: "Envenenado",
    championsRules: "Champions v1.3.0",
    stat: "Stat",
    base: "Base",
    iv: "IV",
    ev: "EV",
    stage: "Nv.",
    final: "Final",
    evUsed: "EVs usados",
    maxIvs: "IVs 31",
    resetEvs: "Cero EVs",
    moves: "Movimientos",
    addMove: "Añadir movimiento",
    closeAddMove: "Cerrar",
    searchMove: "Buscar movimiento de este Pokémon...",
    customMove: "Personalizado",
    apiMove: "De PokéAPI",
    moveName: "Nombre",
    power: "Potencia",
    type: "Tipo",
    category: "Categoría",
    physical: "Físico",
    special: "Especial",
    status: "Estado",
    add: "Añadir",
    noMovesYet: "Sin movimientos añadidos. Pulsa \"Añadir movimiento\".",
    loadingMoves: "Cargando movimientos...",
    selectMovePrompt: "Añade y selecciona un movimiento del atacante para calcular.",
    conditions: "Condiciones",
    critical: "Crítico",
    weather: "Clima",
    weatherNone: "Sin clima",
    weatherSun: "Sol",
    weatherRain: "Lluvia",
    reflect: "Reflejo",
    lightScreen: "Pantalla Luz",
    damageRange: "Daño estimado",
    remainingHp: "PS restantes del defensor",
    rollsLabel: "16 rangos de daño (85%–100%)",
    immune: "Inmune",
    superEffective: "Súper eficaz",
    notVeryEffective: "Poco eficaz",
    neutral: "Neutro",
    statusMoveNote: "Los movimientos de estado no causan daño directo.",
    pickPokemon: "Cambiar Pokémon",
    neutralNature: "Neutro",
    maxMovesHint: "Máx. 4 movimientos",
    accShort: "Prec.",
  },
  ja: {
    heading: "ダメージ計算機",
    subtitle:
      "個体値・努力値・性格・持ち物・特性・天候に加え、Pokémon Championsの最新パッチ仕様に対応。",
    attacker: "攻撃側",
    defender: "防御側",
    swap: "入れ替え",
    level: "レベル",
    nature: "性格",
    item: "持ち物",
    ability: "特性",
    burned: "やけど",
    poisoned: "どく",
    championsRules: "Champions v1.3.0",
    stat: "能力",
    base: "種族値",
    iv: "個体値",
    ev: "努力値",
    stage: "ランク",
    final: "実数値",
    evUsed: "努力値合計",
    maxIvs: "個体値31",
    resetEvs: "努力値0",
    moves: "技構成",
    addMove: "技を追加",
    closeAddMove: "閉じる",
    searchMove: "覚える技を検索...",
    customMove: "カスタム技",
    apiMove: "PokéAPIから",
    moveName: "技名",
    power: "威力",
    type: "タイプ",
    category: "分類",
    physical: "物理",
    special: "特殊",
    status: "変化",
    add: "追加",
    noMovesYet: "技がありません。「技を追加」から登録してください。",
    loadingMoves: "技リスト読込中...",
    selectMovePrompt: "攻撃側の技を追加・選択するとダメージを計算します。",
    conditions: "場の条件",
    critical: "急所",
    weather: "天候",
    weatherNone: "なし",
    weatherSun: "晴れ",
    weatherRain: "雨",
    reflect: "リフレクター",
    lightScreen: "ひかりのかべ",
    damageRange: "ダメージ予測",
    remainingHp: "防御側の残りHP",
    rollsLabel: "16段階乱数 (85%–100%)",
    immune: "無効",
    superEffective: "ばつぐん",
    notVeryEffective: "いまひとつ",
    neutral: "等倍",
    statusMoveNote: "変化技は直接ダメージを与えません。",
    pickPokemon: "ポケモン変更",
    neutralNature: "補正なし",
    maxMovesHint: "最大4つ",
    accShort: "命中",
  },
};

interface DamageCalculatorProps {
  pokemonList: PokemonSummary[];
  lang: Language;
  initialAttackerId?: number;
  initialChampionsMode?: boolean;
  onHoverSound?: () => void;
}

interface FighterPanelProps {
  roleLabel: string;
  isAttacker: boolean;
  championsMode: boolean;
  pokemonList: PokemonSummary[];
  detail: PokemonDetail | null;
  loading: boolean;
  build: PokemonBuildConfig;
  lang: Language;
  selectedMoveId: string | null;
  onSelectPokemon: (id: number) => void;
  onUpdateBuild: (updater: (prev: PokemonBuildConfig) => PokemonBuildConfig) => void;
  onSelectMove?: (moveId: string) => void;
  onAddMove: (move: PokemonMoveData) => void;
  onRemoveMove: (moveId: string) => void;
  onHoverSound?: () => void;
}

function FighterPanel({
  roleLabel,
  isAttacker,
  championsMode,
  pokemonList,
  detail,
  loading,
  build,
  lang,
  selectedMoveId,
  onSelectPokemon,
  onUpdateBuild,
  onSelectMove,
  onAddMove,
  onRemoveMove,
  onHoverSound,
}: FighterPanelProps) {
  const t = TRANSLATIONS[lang];
  const c = CALC_COPY[lang];

  const [pickerOpen, setPickerOpen] = useState(false);

  const [addMoveOpen, setAddMoveOpen] = useState(false);
  const [moveMode, setMoveMode] = useState<"api" | "custom">("api");
  const [apiMoveNames, setApiMoveNames] = useState<string[]>([]);
  const [movesLoading, setMovesLoading] = useState(false);
  const [moveQuery, setMoveQuery] = useState("");
  const [addingMoveName, setAddingMoveName] = useState<string | null>(null);

  const [customName, setCustomName] = useState("");
  const [customType, setCustomType] = useState<PokemonTypeKey>("normal");
  const [customCategory, setCustomCategory] = useState<MoveCategory>("physical");
  const [customPower, setCustomPower] = useState(80);

  useEffect(() => {
    if (!addMoveOpen || moveMode !== "api" || !detail) return;
    let active = true;
    setMovesLoading(true);
    fetchPokemonMoveNames(detail.id)
      .then((names) => {
        if (!active) return;
        setApiMoveNames(names);
        setMovesLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setApiMoveNames([]);
        setMovesLoading(false);
      });
    return () => {
      active = false;
    };
  }, [addMoveOpen, moveMode, detail]);

  const filteredApiMoves = useMemo(() => {
    const q = moveQuery.trim().toLowerCase();
    const list = q
      ? apiMoveNames.filter((m) => m.includes(q) || m.replace(/-/g, " ").includes(q))
      : apiMoveNames;
    return list.slice(0, 30);
  }, [apiMoveNames, moveQuery]);

  const finalStats = useMemo(
    () => (detail ? computeAllFinalStats(detail, build) : null),
    [detail, build]
  );

  const totalEvs = STAT_ORDER.reduce((sum, key) => sum + (build.evs[key] || 0), 0);

  const handleAddApiMove = async (moveName: string) => {
    if (build.moves.length >= 4) return;
    setAddingMoveName(moveName);
    try {
      const move = await fetchMoveDetail(moveName);
      onAddMove(move);
      setMoveQuery("");
      if (build.moves.length + 1 >= 4) {
        setAddMoveOpen(false);
      }
    } catch {
      // Ignore transient failure
    } finally {
      setAddingMoveName(null);
    }
  };

  const handleAddCustomMove = () => {
    if (build.moves.length >= 4) return;
    const trimmed = customName.trim();
    if (!trimmed) return;
    const newMove: PokemonMoveData = {
      id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: trimmed.toLowerCase(),
      displayName: trimmed,
      type: customType,
      power: Math.max(0, Math.min(300, Math.floor(customPower || 0))),
      category: customCategory,
      accuracy: 100,
      isCustom: true,
    };
    onAddMove(newMove);
    setCustomName("");
    if (build.moves.length + 1 >= 4) {
      setAddMoveOpen(false);
    }
  };

  const getBaseStat = (key: StatKey): number =>
    detail?.stats.find((s) => s.key === key)?.value ?? 0;

  const selectedNature = NATURES.find((n) => n.id === build.natureId);

  return (
    <div className="rounded-2xl bg-[#0c0c11] border border-[#1f1f28] p-5 sm:p-6 flex flex-col gap-5">
      {/* Header + Pokemon Selector */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
          <button
            type="button"
            onClick={() => setPickerOpen(true)}
            onMouseEnter={onHoverSound}
            aria-label={`${c.pickPokemon}: ${roleLabel}${detail ? ` (${detail.displayName})` : ""}`}
            title={c.pickPokemon}
            className="prism-tile group w-16 h-16 sm:w-20 sm:h-20 shrink-0 cursor-pointer focus:outline-none"
          >
            <div className="prism-glow" aria-hidden="true" />
            <div className="prism-ring h-full">
              <div className="prism-surface h-full w-full flex items-center justify-center p-2 relative">
                {detail ? (
                  <img
                    src={detail.artwork}
                    alt={detail.displayName}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-contain drop-shadow-[0_6px_12px_rgba(0,0,0,0.65)] transition-transform duration-150 group-hover:scale-105"
                  />
                ) : (
                  <PokeballFallback className="w-8 h-8 text-zinc-500" />
                )}
                <span
                  aria-hidden="true"
                  className="absolute bottom-1 right-1 w-5 h-5 rounded-md bg-black/75 border border-white/20 text-zinc-200 flex items-center justify-center opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-150 backdrop-blur-sm"
                >
                  <ArrowLeftRight className="w-2.5 h-2.5" />
                </span>
              </div>
            </div>
          </button>

          <div className="min-w-0">
            <div className="text-[11px] font-medium text-zinc-500 tracking-wide">
              {roleLabel}
              {detail ? ` · ${formatDexNumber(detail.id)}` : ""}
            </div>
            <div className="relative mt-0.5">
              <button
                type="button"
                onClick={() => setPickerOpen(true)}
                className="font-[var(--font-display)] text-xl sm:text-2xl font-bold text-white hover:text-zinc-200 inline-flex items-center gap-1.5 cursor-pointer max-w-full"
              >
                <span className="truncate">
                  {loading ? "..." : detail?.displayName ?? c.pickPokemon}
                </span>
                <ChevronDown className="w-4 h-4 text-zinc-400 shrink-0" />
              </button>
            </div>

            {detail && (
              <div className="flex items-center gap-3 mt-1.5 flex-wrap">
                {detail.types.map((typeKey) => (
                  <span
                    key={typeKey}
                    className="inline-flex items-center gap-1.5 text-xs font-medium"
                    style={{ color: TYPE_META_MAP[typeKey].color }}
                  >
                    <TypeIcon type={typeKey} className="w-3.5 h-3.5 shrink-0" />
                    {t.types[typeKey]}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Status quick toggles for attacker */}
        {isAttacker && (
          <div className="flex flex-col sm:flex-row items-end sm:items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() =>
                onUpdateBuild((prev) => ({ ...prev, burned: !prev.burned }))
              }
              aria-pressed={build.burned}
              className={`h-8 px-2.5 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                build.burned
                  ? "border-[#ff7a45]/60 bg-[#ff7a45]/15 text-[#ff9468]"
                  : "border-[#24242f] text-zinc-400 hover:text-white"
              }`}
            >
              <Flame className="w-3.5 h-3.5" />
              {c.burned}
            </button>
            <button
              type="button"
              onClick={() =>
                onUpdateBuild((prev) => ({ ...prev, poisoned: !prev.poisoned }))
              }
              aria-pressed={Boolean(build.poisoned)}
              className={`h-8 px-2.5 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                build.poisoned
                  ? "border-purple-400/60 bg-purple-500/18 text-purple-300"
                  : "border-[#24242f] text-zinc-400 hover:text-white"
              }`}
            >
              <Skull className="w-3.5 h-3.5" />
              {c.poisoned}
            </button>
          </div>
        )}
      </div>

      {/* Level / Nature / Item row */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 pt-4 border-t border-[#1c1c25]">
        <div className="sm:col-span-3">
          <label className="block text-[11px] text-zinc-500 mb-1">
            {c.level}
          </label>
          <div className="flex items-center gap-1">
            <input
              type="number"
              min={1}
              max={100}
              value={build.level}
              onChange={(e) => {
                const v = Math.max(1, Math.min(100, Number(e.target.value) || 1));
                onUpdateBuild((prev) => ({ ...prev, level: v }));
              }}
              className="w-full h-9 px-2.5 rounded-lg bg-[#13131a] border border-[#252531] text-xs font-[var(--font-mono)] text-white tabular-nums focus:outline-none focus:border-zinc-400"
            />
            <button
              type="button"
              onClick={() =>
                onUpdateBuild((prev) => ({
                  ...prev,
                  level: prev.level === 50 ? 100 : 50,
                }))
              }
              className="h-9 px-2 rounded-lg bg-[#16161f] border border-[#252531] text-[10px] font-[var(--font-mono)] text-zinc-300 hover:text-white cursor-pointer shrink-0"
              title="Alternar Nível 50 / 100"
            >
              {build.level === 50 ? "100" : "50"}
            </button>
          </div>
        </div>

        <div className="sm:col-span-4">
          <label className="block text-[11px] text-zinc-500 mb-1">
            {c.nature}
          </label>
          <select
            value={build.natureId}
            onChange={(e) =>
              onUpdateBuild((prev) => ({ ...prev, natureId: e.target.value }))
            }
            className="w-full h-9 px-2.5 rounded-lg bg-[#13131a] border border-[#252531] text-xs text-white focus:outline-none focus:border-zinc-400 cursor-pointer"
          >
            {NATURES.map((n) => {
              const modText =
                n.plus && n.minus
                  ? ` (+${t.stats[n.plus]}, -${t.stats[n.minus]})`
                  : ` (${c.neutralNature})`;
              return (
                <option key={n.id} value={n.id} className="bg-[#0e0e14]">
                  {n.name}
                  {modText}
                </option>
              );
            })}
          </select>
        </div>

        <div className="sm:col-span-5">
          <ItemSelector
            value={build.itemId}
            lang={lang}
            label={c.item}
            onChange={(itemId) =>
              onUpdateBuild((prev) => ({ ...prev, itemId }))
            }
          />
        </div>

        {detail && detail.abilities.length > 0 && (
          <div className="sm:col-span-12">
            <label className="block text-[11px] text-zinc-500 mb-1">
              {c.ability}
            </label>
            <select
              value={build.abilitySlug ?? detail.abilities[0]?.slug ?? ""}
              onChange={(e) =>
                onUpdateBuild((prev) => ({
                  ...prev,
                  abilitySlug: e.target.value,
                }))
              }
              className="w-full h-9 px-2.5 rounded-lg bg-[#13131a] border border-[#252531] text-xs text-white focus:outline-none focus:border-zinc-400 cursor-pointer"
            >
              {detail.abilities.map((ab) => {
                const ov = championsMode
                  ? getChampionsAbilityOverride(ab.slug)
                  : undefined;
                const extra = ov?.badge ? ` — ${ov.badge[lang]}` : "";
                return (
                  <option key={ab.slug} value={ab.slug} className="bg-[#0e0e14]">
                    {ab.name}
                    {ab.isHidden ? ` ${t.hiddenAbility}` : ""}
                    {extra}
                  </option>
                );
              })}
            </select>
          </div>
        )}
      </div>

      {/* Stats / IV / EV / Stage Table */}
      <div className="flex flex-col gap-2 pt-3 border-t border-[#1c1c25]">
        <div className="flex items-center justify-between gap-2 text-[11px] text-zinc-400">
          <span className="font-[var(--font-mono)] tabular-nums">
            {c.evUsed}:{" "}
            <strong className={totalEvs > 508 ? "text-rose-400" : "text-zinc-200"}>
              {totalEvs}
            </strong>
            /508
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                onUpdateBuild((prev) => ({ ...prev, ivs: { ...DEFAULT_IVS } }))
              }
              className="text-zinc-400 hover:text-white cursor-pointer underline underline-offset-2"
            >
              {c.maxIvs}
            </button>
            <span className="text-zinc-700" aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() =>
                onUpdateBuild((prev) => ({ ...prev, evs: { ...DEFAULT_EVS } }))
              }
              className="text-zinc-400 hover:text-white cursor-pointer underline underline-offset-2"
            >
              {c.resetEvs}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-[74px_38px_48px_56px_50px_44px] sm:grid-cols-[84px_42px_54px_62px_56px_1fr] items-center gap-2 text-[10px] text-zinc-500 pb-1">
          <span>{c.stat}</span>
          <span className="text-right">{c.base}</span>
          <span className="text-center">{c.iv}</span>
          <span className="text-center">{c.ev}</span>
          <span className="text-center">{c.stage}</span>
          <span className="text-right">{c.final}</span>
        </div>

        <div className="flex flex-col gap-1.5">
          {STAT_ORDER.map((statKey) => {
            const isPlus = selectedNature?.plus === statKey;
            const isMinus = selectedNature?.minus === statKey;
            const baseVal = getBaseStat(statKey);
            const finalVal = finalStats ? finalStats[statKey] : 0;

            return (
              <div
                key={statKey}
                className="grid grid-cols-[74px_38px_48px_56px_50px_44px] sm:grid-cols-[84px_42px_54px_62px_56px_1fr] items-center gap-2"
              >
                <span
                  className={`text-xs truncate ${
                    isPlus
                      ? "text-emerald-400 font-medium"
                      : isMinus
                      ? "text-rose-400"
                      : "text-zinc-300"
                  }`}
                >
                  {t.stats[statKey]}
                  {isPlus ? "+" : isMinus ? "−" : ""}
                </span>
                <span className="font-[var(--font-mono)] text-xs text-zinc-500 tabular-nums text-right">
                  {baseVal}
                </span>
                <input
                  type="number"
                  min={0}
                  max={31}
                  aria-label={`${c.iv} ${t.stats[statKey]}`}
                  value={build.ivs[statKey]}
                  onChange={(e) => {
                    const val = Math.max(0, Math.min(31, Number(e.target.value) || 0));
                    onUpdateBuild((prev) => ({
                      ...prev,
                      ivs: { ...prev.ivs, [statKey]: val },
                    }));
                  }}
                  className="h-8 px-1.5 rounded-md bg-[#13131a] border border-[#23232e] text-center text-xs font-[var(--font-mono)] text-zinc-100 tabular-nums focus:outline-none focus:border-zinc-400"
                />
                <input
                  type="number"
                  min={0}
                  max={252}
                  step={4}
                  aria-label={`${c.ev} ${t.stats[statKey]}`}
                  value={build.evs[statKey]}
                  onChange={(e) => {
                    const val = Math.max(0, Math.min(252, Number(e.target.value) || 0));
                    onUpdateBuild((prev) => ({
                      ...prev,
                      evs: { ...prev.evs, [statKey]: val },
                    }));
                  }}
                  className="h-8 px-1.5 rounded-md bg-[#13131a] border border-[#23232e] text-center text-xs font-[var(--font-mono)] text-zinc-100 tabular-nums focus:outline-none focus:border-zinc-400"
                />
                {statKey === "hp" ? (
                  <span className="text-center text-xs text-zinc-600">—</span>
                ) : (
                  <select
                    aria-label={`${c.stage} ${t.stats[statKey]}`}
                    value={build.stages[statKey]}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      onUpdateBuild((prev) => ({
                        ...prev,
                        stages: { ...prev.stages, [statKey]: val },
                      }));
                    }}
                    className="h-8 px-1 rounded-md bg-[#13131a] border border-[#23232e] text-center text-[11px] font-[var(--font-mono)] text-zinc-200 tabular-nums focus:outline-none focus:border-zinc-400 cursor-pointer"
                  >
                    {[6, 5, 4, 3, 2, 1, 0, -1, -2, -3, -4, -5, -6].map((st) => (
                      <option key={st} value={st} className="bg-[#0e0e14]">
                        {st > 0 ? `+${st}` : st}
                      </option>
                    ))}
                  </select>
                )}
                <span className="font-[var(--font-mono)] text-xs font-semibold text-white tabular-nums text-right">
                  {finalVal}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Moves Manager */}
      <div className="flex flex-col gap-3 pt-4 border-t border-[#1c1c25]">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <h3 className="text-xs font-medium text-zinc-300">{c.moves}</h3>
            <span className="text-[11px] text-zinc-500 font-[var(--font-mono)] tabular-nums">
              {build.moves.length}/4
            </span>
          </div>

          {build.moves.length < 4 ? (
            <button
              type="button"
              onClick={() => setAddMoveOpen((o) => !o)}
              className="h-8 px-3 rounded-lg border border-[#262633] text-xs font-medium text-zinc-200 hover:text-white hover:border-zinc-400 inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              {addMoveOpen ? (
                <>
                  <X className="w-3.5 h-3.5" />
                  {c.closeAddMove}
                </>
              ) : (
                <>
                  <Plus className="w-3.5 h-3.5" />
                  {c.addMove}
                </>
              )}
            </button>
          ) : (
            <span className="text-[11px] text-zinc-500">{c.maxMovesHint}</span>
          )}
        </div>

        {/* Saved move slots */}
        {build.moves.length === 0 ? (
          <p className="text-xs text-zinc-500 py-2">{c.noMovesYet}</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {build.moves.map((move) => {
              const isSelected = isAttacker && selectedMoveId === move.id;
              const resolvedMove = resolveMoveForMode(move, championsMode);
              return (
                <MoveHoverPreview
                  key={move.id}
                  moveName={move.name}
                  initialMove={move}
                  lang={lang}
                  championsMode={championsMode}
                >
                  <div
                    onClick={() => isAttacker && onSelectMove?.(move.id)}
                    role={isAttacker ? "button" : undefined}
                    tabIndex={isAttacker ? 0 : undefined}
                    onKeyDown={(e) => {
                      if (isAttacker && (e.key === "Enter" || e.key === " ")) {
                        e.preventDefault();
                        onSelectMove?.(move.id);
                      }
                    }}
                    className={`flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl border transition-colors ${
                      isAttacker ? "cursor-pointer" : ""
                    } ${
                      isSelected
                        ? "bg-[#191926] border-white/45 text-white"
                        : "bg-[#111118] border-[#21212c] text-zinc-200 hover:border-zinc-500"
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <TypeIcon type={resolvedMove.type} className="w-4 h-4 shrink-0" />
                      <div className="min-w-0">
                        <div className="text-xs font-medium truncate flex items-center gap-1.5">
                          <span className="truncate">{resolvedMove.displayName}</span>
                          {resolvedMove.championsPatched && (
                            <span
                              className="w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0"
                              title={`Patch ${resolvedMove.patchLabel ?? "Champions"}`}
                            />
                          )}
                        </div>
                        <div className="text-[10px] text-zinc-500 font-[var(--font-mono)] tabular-nums truncate">
                          {resolvedMove.category === "physical"
                            ? c.physical
                            : resolvedMove.category === "special"
                            ? c.special
                            : c.status}
                          {resolvedMove.power > 0 ? ` · ${resolvedMove.power}` : ""}
                          {resolvedMove.accuracy !== null && resolvedMove.accuracy !== undefined
                            ? ` · ${resolvedMove.accuracy}%`
                            : " · ∞"}
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onRemoveMove(move.id);
                      }}
                      aria-label={`Remover ${move.displayName}`}
                      className="p-1 text-zinc-500 hover:text-rose-400 transition-colors cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </MoveHoverPreview>
              );
            })}
          </div>
        )}

        {/* Add move panel */}
        {addMoveOpen && build.moves.length < 4 && (
          <div className="rounded-xl bg-[#101018] border border-[#242430] p-3.5 flex flex-col gap-3">
            <div className="flex items-center gap-1 p-1 rounded-lg bg-[#09090d] w-fit">
              <button
                type="button"
                onClick={() => setMoveMode("api")}
                className={`px-3 py-1 rounded-md text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  moveMode === "api"
                    ? "bg-[#1d1d29] text-white"
                    : "text-zinc-400 hover:text-white"
                }`}
              >
                {c.apiMove}
              </button>
              <button
                type="button"
                onClick={() => setMoveMode("custom")}
                className={`px-3 py-1 rounded-md text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  moveMode === "custom"
                    ? "bg-[#1d1d29] text-white"
                    : "text-zinc-400 hover:text-white"
                }`}
              >
                {c.customMove}
              </button>
            </div>

            {moveMode === "api" ? (
              <div className="flex flex-col gap-2">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={moveQuery}
                    onChange={(e) => setMoveQuery(e.target.value)}
                    placeholder={c.searchMove}
                    className="w-full h-9 pl-8 pr-3 rounded-lg bg-[#161620] border border-[#252532] text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-zinc-400"
                  />
                </div>
                {movesLoading ? (
                  <p className="text-xs text-zinc-500 py-2">{c.loadingMoves}</p>
                ) : (
                  <div className="max-h-44 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-1">
                    {filteredApiMoves.map((moveName) => {
                      const alreadyAdded = build.moves.some((m) => m.name === moveName);
                      const isAdding = addingMoveName === moveName;
                      return (
                        <MoveHoverPreview
                          key={moveName}
                          moveName={moveName}
                          lang={lang}
                          championsMode={championsMode}
                        >
                          <button
                            type="button"
                            disabled={alreadyAdded || isAdding}
                            onClick={() => void handleAddApiMove(moveName)}
                            className="w-full px-2.5 py-2 rounded-lg text-left text-xs text-zinc-200 bg-[#14141e] hover:bg-[#1e1e2c] disabled:opacity-40 flex items-center justify-between gap-2 transition-colors cursor-pointer"
                          >
                            <span className="truncate">{formatPokemonName(moveName)}</span>
                            <Plus className="w-3 h-3 text-zinc-400 shrink-0" />
                          </button>
                        </MoveHoverPreview>
                      );
                    })}
                  </div>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                <input
                  type="text"
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  placeholder={c.moveName}
                  className="sm:col-span-5 h-9 px-3 rounded-lg bg-[#161620] border border-[#252532] text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-zinc-400"
                />
                <select
                  value={customType}
                  onChange={(e) => setCustomType(e.target.value as PokemonTypeKey)}
                  aria-label={c.type}
                  className="sm:col-span-3 h-9 px-2 rounded-lg bg-[#161620] border border-[#252532] text-xs text-white focus:outline-none focus:border-zinc-400 cursor-pointer"
                >
                  {POKEMON_TYPES.map((tp) => (
                    <option key={tp.key} value={tp.key} className="bg-[#0e0e14]">
                      {t.types[tp.key]}
                    </option>
                  ))}
                </select>
                <select
                  value={customCategory}
                  onChange={(e) => setCustomCategory(e.target.value as MoveCategory)}
                  aria-label={c.category}
                  className="sm:col-span-2 h-9 px-2 rounded-lg bg-[#161620] border border-[#252532] text-xs text-white focus:outline-none focus:border-zinc-400 cursor-pointer"
                >
                  <option value="physical" className="bg-[#0e0e14]">{c.physical}</option>
                  <option value="special" className="bg-[#0e0e14]">{c.special}</option>
                </select>
                <input
                  type="number"
                  min={1}
                  max={300}
                  value={customPower}
                  onChange={(e) => setCustomPower(Number(e.target.value) || 0)}
                  aria-label={c.power}
                  placeholder={c.power}
                  className="sm:col-span-2 h-9 px-2.5 rounded-lg bg-[#161620] border border-[#252532] text-xs font-[var(--font-mono)] text-white tabular-nums focus:outline-none focus:border-zinc-400"
                />
                <div className="sm:col-span-12 flex justify-end">
                  <button
                    type="button"
                    onClick={handleAddCustomMove}
                    disabled={!customName.trim()}
                    className="h-9 px-4 rounded-lg bg-white text-[#050505] text-xs font-semibold hover:bg-zinc-200 disabled:opacity-40 cursor-pointer"
                  >
                    {c.add}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <PokemonPickerModal
        open={pickerOpen}
        roleLabel={roleLabel}
        currentPokemonId={build.pokemonId}
        pokemonList={pokemonList}
        lang={lang}
        championsMode={championsMode}
        onSelect={onSelectPokemon}
        onClose={() => setPickerOpen(false)}
        onHoverSound={onHoverSound}
      />
    </div>
  );
}

export function DamageCalculator({
  pokemonList,
  lang,
  initialAttackerId,
  initialChampionsMode = false,
  onHoverSound,
}: DamageCalculatorProps) {
  const t = TRANSLATIONS[lang];
  const c = CALC_COPY[lang];

  const [savedMovesMap, setSavedMovesMap] = useState<Record<number, PokemonMoveData[]>>(
    () => loadSavedMovesMap()
  );

  const [attackerBuild, setAttackerBuild] = useState<PokemonBuildConfig>(() => {
    const id = initialAttackerId ?? 25; // Pikachu
    const base = createDefaultBuild(id);
    const saved = loadSavedMovesMap()[id];
    return {
      ...base,
      natureId: id === 25 ? "timid" : "hardy",
      evs:
        id === 25
          ? { ...DEFAULT_EVS, "special-attack": 252, speed: 252 }
          : { ...DEFAULT_EVS },
      moves:
        saved && saved.length > 0
          ? saved
          : id === 25
          ? [
              {
                id: "thunderbolt",
                name: "thunderbolt",
                displayName: "Thunderbolt",
                type: "electric",
                power: 90,
                category: "special",
                accuracy: 100,
              },
              {
                id: "volt-tackle",
                name: "volt-tackle",
                displayName: "Volt Tackle",
                type: "electric",
                power: 120,
                category: "physical",
                accuracy: 100,
              },
            ]
          : [],
    };
  });

  const [defenderBuild, setDefenderBuild] = useState<PokemonBuildConfig>(() => {
    const id = 6; // Charizard
    const base = createDefaultBuild(id);
    const saved = loadSavedMovesMap()[id];
    return {
      ...base,
      moves: saved ?? [],
    };
  });

  const [attackerDetail, setAttackerDetail] = useState<PokemonDetail | null>(null);
  const [defenderDetail, setDefenderDetail] = useState<PokemonDetail | null>(null);
  const [attackerLoading, setAttackerLoading] = useState(true);
  const [defenderLoading, setDefenderLoading] = useState(true);

  const [selectedMoveId, setSelectedMoveId] = useState<string | null>(
    attackerBuild.moves[0]?.id ?? null
  );

  const [conditions, setConditions] = useState<BattleConditions>({
    critical: false,
    weather: "none",
    reflect: false,
    lightScreen: false,
    championsMode: initialChampionsMode,
  });

  useEffect(() => {
    setConditions((prev) => ({ ...prev, championsMode: initialChampionsMode }));
  }, [initialChampionsMode]);

  // Load attacker detail when changed
  useEffect(() => {
    let active = true;
    setAttackerLoading(true);
    fetchPokemonDetail(attackerBuild.pokemonId)
      .then((d) => {
        if (!active) return;
        setAttackerDetail(d);
        setAttackerLoading(false);
      })
      .catch(() => {
        if (active) setAttackerLoading(false);
      });
    return () => {
      active = false;
    };
  }, [attackerBuild.pokemonId]);

  // Load defender detail when changed
  useEffect(() => {
    let active = true;
    setDefenderLoading(true);
    fetchPokemonDetail(defenderBuild.pokemonId)
      .then((d) => {
        if (!active) return;
        setDefenderDetail(d);
        setDefenderLoading(false);
      })
      .catch(() => {
        if (active) setDefenderLoading(false);
      });
    return () => {
      active = false;
    };
  }, [defenderBuild.pokemonId]);

  // React to external initialAttackerId changes (e.g. clicking "Calcular dano" in Detail Modal)
  useEffect(() => {
    if (!initialAttackerId || initialAttackerId === attackerBuild.pokemonId) return;
    const saved = savedMovesMap[initialAttackerId] ?? [];
    setAttackerBuild({
      ...createDefaultBuild(initialAttackerId),
      moves: saved,
    });
    setSelectedMoveId(saved[0]?.id ?? null);
  }, [initialAttackerId]);

  // Persist moves whenever savedMovesMap changes
  useEffect(() => {
    saveMovesMap(savedMovesMap);
  }, [savedMovesMap]);

  const handleSelectAttacker = (id: number) => {
    const saved = savedMovesMap[id] ?? [];
    setAttackerBuild({
      ...createDefaultBuild(id),
      moves: saved,
    });
    setSelectedMoveId(saved[0]?.id ?? null);
  };

  const handleSelectDefender = (id: number) => {
    const saved = savedMovesMap[id] ?? [];
    setDefenderBuild({
      ...createDefaultBuild(id),
      moves: saved,
    });
  };

  const handleAddAttackerMove = (move: PokemonMoveData) => {
    setAttackerBuild((prev) => {
      if (prev.moves.length >= 4 || prev.moves.some((m) => m.id === move.id)) {
        return prev;
      }
      const nextMoves = [...prev.moves, move];
      setSavedMovesMap((m) => ({ ...m, [prev.pokemonId]: nextMoves }));
      return { ...prev, moves: nextMoves };
    });
    setSelectedMoveId(move.id);
  };

  const handleRemoveAttackerMove = (moveId: string) => {
    setAttackerBuild((prev) => {
      const nextMoves = prev.moves.filter((m) => m.id !== moveId);
      setSavedMovesMap((m) => ({ ...m, [prev.pokemonId]: nextMoves }));
      if (selectedMoveId === moveId) {
        setSelectedMoveId(nextMoves[0]?.id ?? null);
      }
      return { ...prev, moves: nextMoves };
    });
  };

  const handleAddDefenderMove = (move: PokemonMoveData) => {
    setDefenderBuild((prev) => {
      if (prev.moves.length >= 4 || prev.moves.some((m) => m.id === move.id)) {
        return prev;
      }
      const nextMoves = [...prev.moves, move];
      setSavedMovesMap((m) => ({ ...m, [prev.pokemonId]: nextMoves }));
      return { ...prev, moves: nextMoves };
    });
  };

  const handleRemoveDefenderMove = (moveId: string) => {
    setDefenderBuild((prev) => {
      const nextMoves = prev.moves.filter((m) => m.id !== moveId);
      setSavedMovesMap((m) => ({ ...m, [prev.pokemonId]: nextMoves }));
      return { ...prev, moves: nextMoves };
    });
  };

  const handleSwapSides = () => {
    const prevAtk = attackerBuild;
    const prevDef = defenderBuild;
    setAttackerBuild(prevDef);
    setDefenderBuild(prevAtk);
    setSelectedMoveId(prevDef.moves[0]?.id ?? null);
  };

  const activeMove =
    attackerBuild.moves.find((m) => m.id === selectedMoveId) ??
    attackerBuild.moves[0] ??
    null;

  const resolvedActiveMove = activeMove
    ? resolveMoveForMode(activeMove, Boolean(conditions.championsMode))
    : null;

  const result = useMemo(() => {
    if (!attackerDetail || !defenderDetail || !activeMove) return null;
    return calculateDamage(
      attackerDetail,
      attackerBuild,
      defenderDetail,
      defenderBuild,
      activeMove,
      conditions
    );
  }, [
    attackerDetail,
    attackerBuild,
    defenderDetail,
    defenderBuild,
    activeMove,
    conditions,
  ]);

  const remainMinPct = result
    ? Math.max(0, 100 - result.maxPercent)
    : 100;
  const remainMaxPct = result
    ? Math.max(0, 100 - result.minPercent)
    : 100;

  return (
    <section className="flex flex-col gap-8" aria-label={c.heading}>
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-[var(--font-display)] text-[clamp(1.85rem,3.6vw,2.75rem)] font-bold tracking-tight text-white">
            {c.heading}
          </h1>
          <p className="text-sm text-zinc-400 mt-1.5 max-w-2xl leading-relaxed">
            {c.subtitle}
          </p>
        </div>

        <button
          type="button"
          onClick={handleSwapSides}
          className="h-10 px-4 rounded-xl border border-[#262632] bg-[#0e0e14] text-xs font-medium text-zinc-200 hover:text-white hover:border-zinc-400 inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <ArrowLeftRight className="w-3.5 h-3.5" />
          {c.swap}
        </button>
      </div>

      {/* Live Result Card wrapped in Switch 2 rainbow frame */}
      <div className="prism-always">
        <div className="prism-glow" aria-hidden="true" />
        <div className="prism-modal-ring">
          <div className="prism-modal-surface p-5 sm:p-7 flex flex-col gap-5">
            {!result || !activeMove || !attackerDetail || !defenderDetail ? (
              <div className="py-4 text-center text-sm text-zinc-400">
                {c.selectMovePrompt}
              </div>
            ) : result.maxDamage === 0 && result.typeMultiplier !== 0 ? (
              <div className="py-4 text-center text-sm text-zinc-400">
                {c.statusMoveNote}
              </div>
            ) : (
              <>
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center gap-2 text-xs text-zinc-400 flex-wrap">
                      <span className="font-semibold text-white">
                        {attackerDetail.displayName}
                      </span>
                      <span
                        className="inline-flex items-center gap-1.5 font-medium"
                        style={{ color: TYPE_META_MAP[activeMove.type].color }}
                      >
                        <TypeIcon type={activeMove.type} className="w-3.5 h-3.5 shrink-0" />
                        {activeMove.displayName}
                        {resolvedActiveMove && resolvedActiveMove.power > 0 && (
                          <span className="font-[var(--font-mono)] text-[11px] text-zinc-400 tabular-nums">
                            ({resolvedActiveMove.power}
                            {resolvedActiveMove.accuracy !== null &&
                            resolvedActiveMove.accuracy !== undefined
                              ? ` · ${resolvedActiveMove.accuracy}%`
                              : " · ∞"}
                            )
                          </span>
                        )}
                      </span>
                      <span className="text-zinc-600" aria-hidden="true">→</span>
                      <span className="font-semibold text-white">
                        {defenderDetail.displayName}
                      </span>
                    </div>

                    <div className="flex items-baseline gap-3 flex-wrap">
                      <span className="font-[var(--font-mono)] text-3xl sm:text-4xl font-bold text-white tabular-nums tracking-tight">
                        {result.minDamage} – {result.maxDamage}
                      </span>
                      <span className="font-[var(--font-mono)] text-base sm:text-lg text-zinc-300 tabular-nums">
                        ({result.minPercent}% – {result.maxPercent}%)
                      </span>
                    </div>

                    <div className="flex items-center gap-2.5 flex-wrap text-xs">
                      <span className="inline-flex items-center gap-1.5 font-medium" style={{ color: TYPE_META_MAP[activeMove.type].color }}>
                        <TypeIcon type={activeMove.type} className="w-3.5 h-3.5 shrink-0" />
                        {result.typeMultiplier === 0
                          ? c.immune
                          : result.typeMultiplier > 1
                          ? `${c.superEffective} ${result.typeMultiplier}×`
                          : result.typeMultiplier < 1
                          ? `${c.notVeryEffective} ${result.typeMultiplier}×`
                          : `${c.neutral} 1×`}
                      </span>
                      {result.tags.map((tag) => (
                        <span key={tag} className="text-zinc-400">
                          · {tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-col items-start lg:items-end gap-2 shrink-0 min-w-[200px]">
                    <span className="font-[var(--font-display)] text-2xl font-bold text-white">
                      {result.hitsToKO}
                    </span>
                    <span className="text-[11px] text-zinc-400 font-[var(--font-mono)] tabular-nums">
                      {c.remainingHp}: {Math.max(0, result.defenderMaxHp - result.maxDamage)}–
                      {Math.max(0, result.defenderMaxHp - result.minDamage)} / {result.defenderMaxHp}
                    </span>
                    {/* Dual-range HP bar */}
                    <div className="w-full max-w-[240px] h-2.5 rounded-full bg-[#1a1a24] overflow-hidden relative">
                      <div
                        className="absolute inset-y-0 left-0 bg-emerald-400/35 transition-all duration-200"
                        style={{ width: `${remainMaxPct}%` }}
                      />
                      <div
                        className="absolute inset-y-0 left-0 bg-emerald-400 transition-all duration-200"
                        style={{ width: `${remainMinPct}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* 16 individual rolls */}
                <div className="pt-4 border-t border-[#1e1e28]">
                  <div className="text-[11px] text-zinc-500 mb-1.5">
                    {c.rollsLabel}
                  </div>
                  <div className="flex flex-wrap gap-x-2.5 gap-y-1 font-[var(--font-mono)] text-xs text-zinc-300 tabular-nums">
                    {result.rolls.map((val, idx) => (
                      <span
                        key={idx}
                        className={
                          val >= result.defenderMaxHp
                            ? "text-[#ff708c] font-semibold"
                            : undefined
                        }
                      >
                        {val}
                      </span>
                    ))}
                  </div>
                </div>
              </>
            )}

            {/* Battle Conditions strip */}
            <div className="flex flex-wrap items-center gap-2 pt-4 border-t border-[#1e1e28]">
              <span className="text-[11px] text-zinc-500 mr-1">{c.conditions}:</span>
              <button
                type="button"
                onClick={() =>
                  setConditions((prev) => ({
                    ...prev,
                    championsMode: !prev.championsMode,
                  }))
                }
                aria-pressed={Boolean(conditions.championsMode)}
                className={`h-8 px-3 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                  conditions.championsMode
                    ? "border-blue-400/60 bg-blue-500/18 text-amber-300"
                    : "border-[#262632] text-zinc-400 hover:text-white"
                }`}
              >
                <Trophy className="w-3 h-3" />
                {c.championsRules}
              </button>

              <button
                type="button"
                onClick={() =>
                  setConditions((prev) => ({ ...prev, critical: !prev.critical }))
                }
                aria-pressed={conditions.critical}
                className={`h-8 px-3 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                  conditions.critical
                    ? "border-amber-400/60 bg-amber-400/15 text-amber-300"
                    : "border-[#262632] text-zinc-400 hover:text-white"
                }`}
              >
                <Sparkles className="w-3 h-3" />
                {c.critical}
              </button>

              {(["none", "sun", "rain"] as WeatherCondition[]).map((w) => (
                <button
                  key={w}
                  type="button"
                  onClick={() => setConditions((prev) => ({ ...prev, weather: w }))}
                  className={`h-8 px-3 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                    conditions.weather === w
                      ? "border-white/45 bg-white/12 text-white"
                      : "border-[#262632] text-zinc-400 hover:text-white"
                  }`}
                >
                  {w === "none"
                    ? c.weatherNone
                    : w === "sun"
                    ? c.weatherSun
                    : c.weatherRain}
                </button>
              ))}

              <button
                type="button"
                onClick={() =>
                  setConditions((prev) => ({ ...prev, reflect: !prev.reflect }))
                }
                aria-pressed={conditions.reflect}
                className={`h-8 px-3 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                  conditions.reflect
                    ? "border-sky-400/60 bg-sky-400/15 text-sky-300"
                    : "border-[#262632] text-zinc-400 hover:text-white"
                }`}
              >
                {c.reflect}
              </button>

              <button
                type="button"
                onClick={() =>
                  setConditions((prev) => ({
                    ...prev,
                    lightScreen: !prev.lightScreen,
                  }))
                }
                aria-pressed={conditions.lightScreen}
                className={`h-8 px-3 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                  conditions.lightScreen
                    ? "border-violet-400/60 bg-violet-400/15 text-violet-300"
                    : "border-[#262632] text-zinc-400 hover:text-white"
                }`}
              >
                {c.lightScreen}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Attacker & Defender side-by-side */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 items-start">
        <FighterPanel
          roleLabel={c.attacker}
          isAttacker
          championsMode={Boolean(conditions.championsMode)}
          pokemonList={pokemonList}
          detail={attackerDetail}
          loading={attackerLoading}
          build={attackerBuild}
          lang={lang}
          selectedMoveId={activeMove?.id ?? null}
          onSelectPokemon={handleSelectAttacker}
          onUpdateBuild={setAttackerBuild}
          onSelectMove={setSelectedMoveId}
          onAddMove={handleAddAttackerMove}
          onRemoveMove={handleRemoveAttackerMove}
          onHoverSound={onHoverSound}
        />

        <FighterPanel
          roleLabel={c.defender}
          isAttacker={false}
          championsMode={Boolean(conditions.championsMode)}
          pokemonList={pokemonList}
          detail={defenderDetail}
          loading={defenderLoading}
          build={defenderBuild}
          lang={lang}
          selectedMoveId={null}
          onSelectPokemon={handleSelectDefender}
          onUpdateBuild={setDefenderBuild}
          onAddMove={handleAddDefenderMove}
          onRemoveMove={handleRemoveDefenderMove}
          onHoverSound={onHoverSound}
        />
      </div>
    </section>
  );
}
