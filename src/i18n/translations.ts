import type { PokemonTypeKey } from "../types/pokemon";

export type Language = "pt" | "en" | "es" | "ja";

export interface LanguageOption {
  code: Language;
  shortLabel: string;
  label: string;
  htmlLang: string;
}

export const LANGUAGE_OPTIONS: LanguageOption[] = [
  { code: "pt", shortLabel: "PT", label: "Português", htmlLang: "pt-BR" },
  { code: "en", shortLabel: "EN", label: "English", htmlLang: "en" },
  { code: "es", shortLabel: "ES", label: "Español", htmlLang: "es" },
  { code: "ja", shortLabel: "JA", label: "日本語", htmlLang: "ja" },
];

export interface TranslationStrings {
  siteTitle: string;
  pageTitle: string;
  brand: string;
  championsBrand: string;
  championsTitle: string;
  championsSubtitle: string;
  patchNotesBtn: string;
  patchAll: string;
  patch13: string;
  patch12: string;
  patch11: string;
  patch10: string;
  patchMega: string;
  verifiedCount: string;
  navExplore: string;
  navRegions: string;
  navTypes: string;
  navFavorites: string;
  navCalculator: string;
  navBattle: string;
  random: string;
  heroTitle: string;
  heroSubtitle: string;
  shownCount: string;
  catalogCount: string;
  searchPlaceholder: string;
  searchAria: string;
  clearSearch: string;
  favorites: string;
  shiny: string;
  soundOn: string;
  soundOff: string;
  soundTurnOffAria: string;
  soundTurnOnAria: string;
  allRegions: string;
  allTypes: string;
  activeFilters: string;
  clearFilters: string;
  filterRegionAria: string;
  filterTypeAria: string;
  pokemonListAria: string;
  tryAgain: string;
  noResultsTitle: string;
  noResultsFavorites: string;
  noResultsFilters: string;
  showAll: string;
  loadMore: (remaining: number) => string;
  footerCredit: string;
  backToTop: string;
  // Card & Modal
  openDetailsAria: (name: string, num: string) => string;
  addFavoriteAria: (name: string) => string;
  removeFavoriteAria: (name: string) => string;
  prevPokemonAria: string;
  nextPokemonAria: string;
  closeDetailsAria: string;
  favorite: string;
  favorited: string;
  shinyForm: string;
  viewShiny: string;
  playingCry: string;
  cryUnavailable: string;
  playCry: string;
  height: string;
  weight: string;
  baseTotal: string;
  abilities: string;
  hiddenAbility: string;
  baseStats: string;
  weaknesses: string;
  resistances: string;
  none: string;
  evolutionChain: string;
  errorLoadDetail: string;
  errorLoadList: string;
  notFound: string;
  levelPrefix: string;
  friendship: string;
  trade: string;
  national: string;
  genLabel: (gen: number) => string;
  descriptionFallbackNote: string;
  types: Record<PokemonTypeKey, string>;
  stats: Record<string, string>;
}

export const TRANSLATIONS: Record<Language, TranslationStrings> = {
  pt: {
    siteTitle: "Pokédex — Edição Prisma",
    pageTitle: "Pokédex — Edição Prisma",
    brand: "Pokédex",
    championsBrand: "ChampionsDex",
    championsTitle: "ChampionsDex — Patch 1.3.0",
    championsSubtitle:
      "Apenas Pokémon disponíveis em Pokémon Champions na Regulation M-D atual (2 de dezembro de 2026), com base nas notas do Serebii.",
    patchNotesBtn: "Notas do Patch",
    patchAll: "Todos (v1.3)",
    patch13: "Novos · v1.3 (M-D)",
    patch12: "v1.2 (M-C)",
    patch11: "v1.1 (M-B)",
    patch10: "Base · v1.0 (M-A)",
    patchMega: "Com Mega",
    verifiedCount: "no elenco Champions",
    navExplore: "Explorar",
    navRegions: "Regiões",
    navTypes: "Tipos",
    navFavorites: "Favoritos",
    navCalculator: "Calculadora",
    navBattle: "Random Battle",
    random: "Aleatório",
    heroTitle: "Enciclopédia Nacional Pokémon",
    heroSubtitle:
      "Passe o cursor sobre qualquer ícone para acender o contorno prismático e clique para abrir atributos, fraquezas e evoluções.",
    shownCount: "exibidos",
    catalogCount: "no catálogo",
    searchPlaceholder: "Buscar por nome ou número (ex: Pikachu, 0025)",
    searchAria: "Buscar Pokémon por nome ou número",
    clearSearch: "Limpar busca",
    favorites: "Favoritos",
    shiny: "Brilhantes",
    soundOn: "Som ligado",
    soundOff: "Mudo",
    soundTurnOffAria: "Desativar som de navegação",
    soundTurnOnAria: "Ativar som de navegação",
    allRegions: "Todas",
    allTypes: "Todos os tipos",
    activeFilters: "Filtros ativos",
    clearFilters: "Limpar filtros",
    filterRegionAria: "Filtrar por região",
    filterTypeAria: "Filtrar por tipo",
    pokemonListAria: "Lista de Pokémon",
    tryAgain: "Tentar novamente",
    noResultsTitle: "Nenhum Pokémon encontrado",
    noResultsFavorites:
      "Você ainda não favoritou nenhum Pokémon. Clique no coração de qualquer ícone para salvá-lo aqui.",
    noResultsFilters:
      "Tente buscar outro nome, número ou remover alguns filtros ativos.",
    showAll: "Mostrar todos",
    loadMore: (remaining) => `Carregar mais (${remaining} restantes)`,
    footerCredit: "Pokédex — Dados fornecidos pela PokéAPI",
    backToTop: "Voltar ao topo",
    openDetailsAria: (name, num) => `Abrir detalhes de ${name}, número ${num}`,
    addFavoriteAria: (name) => `Adicionar ${name} aos favoritos`,
    removeFavoriteAria: (name) => `Remover ${name} dos favoritos`,
    prevPokemonAria: "Pokémon anterior",
    nextPokemonAria: "Próximo Pokémon",
    closeDetailsAria: "Fechar detalhes",
    favorite: "Favoritar",
    favorited: "Favoritado",
    shinyForm: "Forma brilhante",
    viewShiny: "Ver brilhante",
    playingCry: "Tocando...",
    cryUnavailable: "Áudio indisponível",
    playCry: "Ouvir grito",
    height: "Altura",
    weight: "Peso",
    baseTotal: "Total Base",
    abilities: "Habilidades",
    hiddenAbility: "(Oculta)",
    baseStats: "Atributos Base",
    weaknesses: "Fraquezas",
    resistances: "Resistências e Imunidades",
    none: "Nenhuma",
    evolutionChain: "Linha Evolutiva",
    errorLoadDetail: "Não foi possível carregar os detalhes deste Pokémon.",
    errorLoadList: "Não foi possível carregar a lista de Pokémon.",
    notFound: "Pokémon não encontrado.",
    levelPrefix: "Nv.",
    friendship: "Amizade",
    trade: "Troca",
    national: "Nacional",
    genLabel: (gen) => `Gen ${gen}`,
    descriptionFallbackNote: "(EN)",
    types: {
      normal: "Normal",
      fire: "Fogo",
      water: "Água",
      electric: "Elétrico",
      grass: "Planta",
      ice: "Gelo",
      fighting: "Lutador",
      poison: "Venenoso",
      ground: "Terrestre",
      flying: "Voador",
      psychic: "Psíquico",
      bug: "Inseto",
      rock: "Pedra",
      ghost: "Fantasma",
      dragon: "Dragão",
      dark: "Sombrio",
      steel: "Aço",
      fairy: "Fada",
    },
    stats: {
      hp: "HP",
      attack: "Ataque",
      defense: "Defesa",
      "special-attack": "Atq. Esp.",
      "special-defense": "Def. Esp.",
      speed: "Velocidade",
    },
  },
  en: {
    siteTitle: "Pokédex — Prism Edition",
    pageTitle: "Pokédex — Prism Edition",
    brand: "Pokédex",
    championsBrand: "ChampionsDex",
    championsTitle: "ChampionsDex — Patch 1.3.0",
    championsSubtitle:
      "Only Pokémon available in Pokémon Champions for the current Regulation M-D (December 2, 2026), sourced from Serebii patch notes.",
    patchNotesBtn: "Patch Notes",
    patchAll: "All (v1.3)",
    patch13: "New · v1.3 (M-D)",
    patch12: "v1.2 (M-C)",
    patch11: "v1.1 (M-B)",
    patch10: "Base · v1.0 (M-A)",
    patchMega: "Has Mega",
    verifiedCount: "in Champions roster",
    navExplore: "Explore",
    navRegions: "Regions",
    navTypes: "Types",
    navFavorites: "Favorites",
    navCalculator: "Calculator",
    navBattle: "Random Battle",
    random: "Random",
    heroTitle: "National Pokémon Encyclopedia",
    heroSubtitle:
      "Hover over any icon to ignite its prismatic border, then click to inspect stats, weaknesses, and evolutions.",
    shownCount: "shown",
    catalogCount: "in catalog",
    searchPlaceholder: "Search by name or number (e.g., Pikachu, 0025)",
    searchAria: "Search Pokémon by name or number",
    clearSearch: "Clear search",
    favorites: "Favorites",
    shiny: "Shiny",
    soundOn: "Sound on",
    soundOff: "Muted",
    soundTurnOffAria: "Mute navigation sound",
    soundTurnOnAria: "Enable navigation sound",
    allRegions: "All",
    allTypes: "All types",
    activeFilters: "Active filters",
    clearFilters: "Clear filters",
    filterRegionAria: "Filter by region",
    filterTypeAria: "Filter by type",
    pokemonListAria: "Pokémon list",
    tryAgain: "Try again",
    noResultsTitle: "No Pokémon found",
    noResultsFavorites:
      "You haven't favorited any Pokémon yet. Click the heart on any icon to save it here.",
    noResultsFilters:
      "Try another name, number, or remove some active filters.",
    showAll: "Show all",
    loadMore: (remaining) => `Load more (${remaining} left)`,
    footerCredit: "Pokédex — Data powered by PokéAPI",
    backToTop: "Back to top",
    openDetailsAria: (name, num) => `Open details for ${name}, number ${num}`,
    addFavoriteAria: (name) => `Add ${name} to favorites`,
    removeFavoriteAria: (name) => `Remove ${name} from favorites`,
    prevPokemonAria: "Previous Pokémon",
    nextPokemonAria: "Next Pokémon",
    closeDetailsAria: "Close details",
    favorite: "Favorite",
    favorited: "Favorited",
    shinyForm: "Shiny form",
    viewShiny: "View shiny",
    playingCry: "Playing...",
    cryUnavailable: "Audio unavailable",
    playCry: "Play cry",
    height: "Height",
    weight: "Weight",
    baseTotal: "Base Total",
    abilities: "Abilities",
    hiddenAbility: "(Hidden)",
    baseStats: "Base Stats",
    weaknesses: "Weaknesses",
    resistances: "Resistances & Immunities",
    none: "None",
    evolutionChain: "Evolution Chain",
    errorLoadDetail: "Could not load details for this Pokémon.",
    errorLoadList: "Could not load the Pokémon list.",
    notFound: "Pokémon not found.",
    levelPrefix: "Lv.",
    friendship: "Friendship",
    trade: "Trade",
    national: "National",
    genLabel: (gen) => `Gen ${gen}`,
    descriptionFallbackNote: "(EN)",
    types: {
      normal: "Normal",
      fire: "Fire",
      water: "Water",
      electric: "Electric",
      grass: "Grass",
      ice: "Ice",
      fighting: "Fighting",
      poison: "Poison",
      ground: "Ground",
      flying: "Flying",
      psychic: "Psychic",
      bug: "Bug",
      rock: "Rock",
      ghost: "Ghost",
      dragon: "Dragon",
      dark: "Dark",
      steel: "Steel",
      fairy: "Fairy",
    },
    stats: {
      hp: "HP",
      attack: "Attack",
      defense: "Defense",
      "special-attack": "Sp. Atk",
      "special-defense": "Sp. Def",
      speed: "Speed",
    },
  },
  es: {
    siteTitle: "Pokédex — Edición Prisma",
    pageTitle: "Pokédex — Edición Prisma",
    brand: "Pokédex",
    championsBrand: "ChampionsDex",
    championsTitle: "ChampionsDex — Parche 1.3.0",
    championsSubtitle:
      "Solo Pokémon disponibles en Pokémon Champions en la Regulation M-D actual (2 de diciembre de 2026), basado en notas de Serebii.",
    patchNotesBtn: "Notas del Parche",
    patchAll: "Todos (v1.3)",
    patch13: "Nuevos · v1.3 (M-D)",
    patch12: "v1.2 (M-C)",
    patch11: "v1.1 (M-B)",
    patch10: "Base · v1.0 (M-A)",
    patchMega: "Con Mega",
    verifiedCount: "en Champions",
    navExplore: "Explorar",
    navRegions: "Regiones",
    navTypes: "Tipos",
    navFavorites: "Favoritos",
    navCalculator: "Calculadora",
    navBattle: "Random Battle",
    random: "Aleatorio",
    heroTitle: "Enciclopedia Nacional Pokémon",
    heroSubtitle:
      "Pasa el cursor sobre cualquier icono para iluminar su borde prismático y haz clic para ver atributos, debilidades y evoluciones.",
    shownCount: "mostrados",
    catalogCount: "en catálogo",
    searchPlaceholder: "Buscar por nombre o número (ej: Pikachu, 0025)",
    searchAria: "Buscar Pokémon por nombre o número",
    clearSearch: "Limpiar búsqueda",
    favorites: "Favoritos",
    shiny: "Variocolor",
    soundOn: "Sonido activo",
    soundOff: "Silencio",
    soundTurnOffAria: "Desactivar sonido de navegación",
    soundTurnOnAria: "Activar sonido de navegación",
    allRegions: "Todas",
    allTypes: "Todos los tipos",
    activeFilters: "Filtros activos",
    clearFilters: "Limpiar filtros",
    filterRegionAria: "Filtrar por región",
    filterTypeAria: "Filtrar por tipo",
    pokemonListAria: "Lista de Pokémon",
    tryAgain: "Intentar de nuevo",
    noResultsTitle: "No se encontraron Pokémon",
    noResultsFavorites:
      "Aún no has guardado favoritos. Haz clic en el corazón de cualquier icono para añadirlo aquí.",
    noResultsFilters:
      "Prueba con otro nombre, número o elimina algunos filtros activos.",
    showAll: "Mostrar todos",
    loadMore: (remaining) => `Cargar más (${remaining} restantes)`,
    footerCredit: "Pokédex — Datos proporcionados por PokéAPI",
    backToTop: "Volver arriba",
    openDetailsAria: (name, num) => `Abrir detalles de ${name}, número ${num}`,
    addFavoriteAria: (name) => `Añadir ${name} a favoritos`,
    removeFavoriteAria: (name) => `Quitar ${name} de favoritos`,
    prevPokemonAria: "Pokémon anterior",
    nextPokemonAria: "Siguiente Pokémon",
    closeDetailsAria: "Cerrar detalles",
    favorite: "Favorito",
    favorited: "Favorito",
    shinyForm: "Forma variocolor",
    viewShiny: "Ver variocolor",
    playingCry: "Reproduciendo...",
    cryUnavailable: "Audio no disponible",
    playCry: "Escuchar grito",
    height: "Altura",
    weight: "Peso",
    baseTotal: "Total Base",
    abilities: "Habilidades",
    hiddenAbility: "(Oculta)",
    baseStats: "Estadísticas Base",
    weaknesses: "Debilidades",
    resistances: "Resistencias e Inmunidades",
    none: "Ninguna",
    evolutionChain: "Cadena Evolutiva",
    errorLoadDetail: "No se pudieron cargar los detalles de este Pokémon.",
    errorLoadList: "No se pudo cargar la lista de Pokémon.",
    notFound: "Pokémon no encontrado.",
    levelPrefix: "Niv.",
    friendship: "Amistad",
    trade: "Intercambio",
    national: "Nacional",
    genLabel: (gen) => `Gen ${gen}`,
    descriptionFallbackNote: "(EN)",
    types: {
      normal: "Normal",
      fire: "Fuego",
      water: "Agua",
      electric: "Eléctrico",
      grass: "Planta",
      ice: "Hielo",
      fighting: "Lucha",
      poison: "Veneno",
      ground: "Tierra",
      flying: "Volador",
      psychic: "Psíquico",
      bug: "Bicho",
      rock: "Roca",
      ghost: "Fantasma",
      dragon: "Dragón",
      dark: "Siniestro",
      steel: "Acero",
      fairy: "Hada",
    },
    stats: {
      hp: "PS",
      attack: "Ataque",
      defense: "Defensa",
      "special-attack": "At. Esp.",
      "special-defense": "Def. Esp.",
      speed: "Velocidad",
    },
  },
  ja: {
    siteTitle: "ポケモン図鑑 — プリズム",
    pageTitle: "ポケモン図鑑 — プリズム",
    brand: "ポケモン図鑑",
    championsBrand: "ChampionsDex",
    championsTitle: "ChampionsDex — Patch 1.3.0",
    championsSubtitle:
      "現在のRegulation M-D（2026年12月2日）でPokémon Championsに参戦中のポケモンのみを掲載（Serebiiパッチノート基準）。",
    patchNotesBtn: "パッチノート",
    patchAll: "すべて (v1.3)",
    patch13: "新規 · v1.3 (M-D)",
    patch12: "v1.2 (M-C)",
    patch11: "v1.1 (M-B)",
    patch10: "初期 · v1.0 (M-A)",
    patchMega: "メガシンカ対応",
    verifiedCount: "Champions参戦中",
    navExplore: "一覧",
    navRegions: "地方",
    navTypes: "タイプ",
    navFavorites: "お気に入り",
    navCalculator: "ダメージ計算",
    navBattle: "ランダムバトル",
    random: "ランダム",
    heroTitle: "全国ポケモン図鑑",
    heroSubtitle:
      "アイコンにカーソルを合わせると虹色のフレームが光ります。クリックしてステータスや進化を確認できます。",
    shownCount: "件表示",
    catalogCount: "件収録",
    searchPlaceholder: "名前や番号で検索 (例: Pikachu, 0025)",
    searchAria: "名前または番号でポケモンを検索",
    clearSearch: "検索をクリア",
    favorites: "お気に入り",
    shiny: "色違い",
    soundOn: "サウンド ON",
    soundOff: "ミュート",
    soundTurnOffAria: "操作音をミュート",
    soundTurnOnAria: "操作音をオンにする",
    allRegions: "すべて",
    allTypes: "全タイプ",
    activeFilters: "適用中のフィルター",
    clearFilters: "フィルターを解除",
    filterRegionAria: "地方で絞り込み",
    filterTypeAria: "タイプで絞り込み",
    pokemonListAria: "ポケモン一覧",
    tryAgain: "再試行",
    noResultsTitle: "該当するポケモンが見つかりません",
    noResultsFavorites:
      "お気に入りはまだありません。アイコンのハートをクリックして追加できます。",
    noResultsFilters:
      "別の名前や番号を試すか、フィルターを解除してください。",
    showAll: "すべて表示",
    loadMore: (remaining) => `もっと見る (残り ${remaining})`,
    footerCredit: "ポケモン図鑑 — データ提供: PokéAPI",
    backToTop: "トップへ戻る",
    openDetailsAria: (name, num) => `${name} (${num}) の詳細を開く`,
    addFavoriteAria: (name) => `${name} をお気に入りに追加`,
    removeFavoriteAria: (name) => `${name} をお気に入りから削除`,
    prevPokemonAria: "前のポケモン",
    nextPokemonAria: "次のポケモン",
    closeDetailsAria: "詳細を閉じる",
    favorite: "お気に入り",
    favorited: "登録済み",
    shinyForm: "色違い表示",
    viewShiny: "色違いを見る",
    playingCry: "再生中...",
    cryUnavailable: "音声なし",
    playCry: "鳴き声を聞く",
    height: "高さ",
    weight: "重さ",
    baseTotal: "種族値合計",
    abilities: "特性",
    hiddenAbility: "(隠れ特性)",
    baseStats: "種族値",
    weaknesses: "弱点",
    resistances: "耐性・無効",
    none: "なし",
    evolutionChain: "進化ルート",
    errorLoadDetail: "詳細データを読み込めませんでした。",
    errorLoadList: "ポケモン一覧を読み込めませんでした。",
    notFound: "ポケモンが見つかりません。",
    levelPrefix: "Lv.",
    friendship: "なつき度",
    trade: "通信交換",
    national: "全国",
    genLabel: (gen) => `第${gen}世代`,
    descriptionFallbackNote: "(EN)",
    types: {
      normal: "ノーマル",
      fire: "ほのお",
      water: "みず",
      electric: "でんき",
      grass: "くさ",
      ice: "こおり",
      fighting: "かくとう",
      poison: "どく",
      ground: "じめん",
      flying: "ひこう",
      psychic: "エスパー",
      bug: "むし",
      rock: "いわ",
      ghost: "ゴースト",
      dragon: "ドラゴン",
      dark: "あく",
      steel: "はがね",
      fairy: "フェアリー",
    },
    stats: {
      hp: "HP",
      attack: "こうげき",
      defense: "ぼうぎょ",
      "special-attack": "とくこう",
      "special-defense": "とくぼう",
      speed: "すばやさ",
    },
  },
};
