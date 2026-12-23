export type ChampionsPatchVersion = "1.3" | "1.2" | "1.1" | "1.0";

export interface ChampionsRosterEntry {
  id: number;
  patch: ChampionsPatchVersion;
  hasMega?: boolean;
  note?: string;
}

/**
 * Curated roster of Pokémon confirmed available in Pokémon Champions
 * through Version 1.3.0 / Regulation Set M-D (December 2, 2026),
 * sourced from Serebii.net patch notes & Bulbapedia regulation listings.
 */
export const CHAMPIONS_CURRENT_VERSION = "1.3.0";
export const CHAMPIONS_CURRENT_REGULATION = "Regulation M-D";
export const CHAMPIONS_PATCH_DATE = "2026-12-02";
export const CHAMPIONS_SEREBII_URL =
  "https://www.serebii.net/pokemonchampions/patch.shtml";

export const CHAMPIONS_ROSTER: ChampionsRosterEntry[] = [
  // === Version 1.3.0 / Regulation M-D (Dec 2, 2026) — 24 confirmed additions ===
  { id: 380, patch: "1.3", hasMega: true }, // Latias (Mega Latias)
  { id: 381, patch: "1.3", hasMega: true }, // Latios (Mega Latios)
  { id: 485, patch: "1.3", hasMega: true }, // Heatran (Mega Heatran)
  { id: 377, patch: "1.3" }, // Regirock
  { id: 378, patch: "1.3" }, // Regice
  { id: 379, patch: "1.3" }, // Registeel
  { id: 486, patch: "1.3" }, // Regigigas
  { id: 894, patch: "1.3" }, // Regieleki
  { id: 895, patch: "1.3" }, // Regidrago
  { id: 638, patch: "1.3" }, // Cobalion
  { id: 639, patch: "1.3" }, // Terrakion
  { id: 640, patch: "1.3" }, // Virizion
  { id: 658, patch: "1.3", hasMega: true, note: "Battle Bond" }, // Greninja
  { id: 326, patch: "1.3" }, // Grumpig
  { id: 330, patch: "1.3" }, // Flygon
  { id: 335, patch: "1.3" }, // Zangoose
  { id: 336, patch: "1.3" }, // Seviper
  { id: 352, patch: "1.3" }, // Kecleon
  { id: 474, patch: "1.3" }, // Porygon-Z
  { id: 615, patch: "1.3" }, // Cryogonal
  { id: 945, patch: "1.3" }, // Grafaiai
  { id: 973, patch: "1.3" }, // Flamigo
  { id: 977, patch: "1.3" }, // Dondozo
  { id: 978, patch: "1.3", hasMega: true }, // Tatsugiri (Mega Tatsugiri)

  // === Version 1.2.0 / Regulation M-C (Sep 9, 2026) ===
  { id: 40, patch: "1.2" }, // Wigglytuff
  { id: 53, patch: "1.2" }, // Persian
  { id: 83, patch: "1.2" }, // Farfetch'd
  { id: 122, patch: "1.2" }, // Mr. Mime
  { id: 317, patch: "1.2" }, // Swalot
  { id: 373, patch: "1.2", hasMega: true }, // Salamence (Mega Salamence)
  { id: 673, patch: "1.2" }, // Gogoat
  { id: 768, patch: "1.2", hasMega: true }, // Golisopod (Mega Golisopod)
  { id: 812, patch: "1.2" }, // Rillaboom
  { id: 815, patch: "1.2" }, // Cinderace
  { id: 818, patch: "1.2" }, // Inteleon
  { id: 828, patch: "1.2" }, // Thievul
  { id: 849, patch: "1.2" }, // Toxtricity
  { id: 853, patch: "1.2" }, // Grapploct
  { id: 863, patch: "1.2" }, // Perrserker
  { id: 865, patch: "1.2" }, // Sirfetch'd
  { id: 871, patch: "1.2" }, // Pincurchin
  { id: 876, patch: "1.2" }, // Indeedee
  { id: 923, patch: "1.2" }, // Pawmot
  { id: 930, patch: "1.2" }, // Arboliva
  { id: 931, patch: "1.2" }, // Squawkabilly
  { id: 943, patch: "1.2" }, // Mabosstiff
  { id: 998, patch: "1.2", hasMega: true }, // Baxcalibur (Mega Baxcalibur)

  // === Version 1.1.0 / Regulation M-B (Jun 17, 2026) — 22 confirmed additions ===
  { id: 45, patch: "1.1" }, // Vileplume
  { id: 211, patch: "1.1" }, // Qwilfish
  { id: 254, patch: "1.1", hasMega: true }, // Sceptile
  { id: 257, patch: "1.1", hasMega: true }, // Blaziken
  { id: 260, patch: "1.1", hasMega: true }, // Swampert
  { id: 303, patch: "1.1", hasMega: true }, // Mawile
  { id: 376, patch: "1.1", hasMega: true }, // Metagross
  { id: 398, patch: "1.1", hasMega: true }, // Staraptor
  { id: 518, patch: "1.1" }, // Musharna
  { id: 545, patch: "1.1", hasMega: true }, // Scolipede
  { id: 560, patch: "1.1", hasMega: true }, // Scrafty
  { id: 604, patch: "1.1", hasMega: true }, // Eelektross
  { id: 668, patch: "1.1", hasMega: true }, // Pyroar
  { id: 687, patch: "1.1", hasMega: true }, // Malamar
  { id: 689, patch: "1.1", hasMega: true }, // Barbaracle
  { id: 691, patch: "1.1", hasMega: true }, // Dragalge
  { id: 861, patch: "1.1" }, // Grimmsnarl
  { id: 870, patch: "1.1", hasMega: true }, // Falinks
  { id: 904, patch: "1.1" }, // Overqwil
  { id: 972, patch: "1.1" }, // Houndstone
  { id: 979, patch: "1.1" }, // Annihilape
  { id: 1000, patch: "1.1" }, // Gholdengo

  // === Version 1.0.0 / Regulation M-A (Apr 8, 2026) — Verified base roster ===
  { id: 3, patch: "1.0", hasMega: true }, // Venusaur
  { id: 6, patch: "1.0", hasMega: true }, // Charizard
  { id: 9, patch: "1.0", hasMega: true }, // Blastoise
  { id: 15, patch: "1.0", hasMega: true }, // Beedrill
  { id: 18, patch: "1.0", hasMega: true }, // Pidgeot
  { id: 24, patch: "1.0" }, // Arbok
  { id: 25, patch: "1.0" }, // Pikachu
  { id: 26, patch: "1.0", hasMega: true }, // Raichu (Mega X / Y)
  { id: 36, patch: "1.0" }, // Clefable
  { id: 38, patch: "1.0" }, // Ninetales
  { id: 59, patch: "1.0" }, // Arcanine
  { id: 65, patch: "1.0", hasMega: true }, // Alakazam
  { id: 68, patch: "1.0" }, // Machamp
  { id: 71, patch: "1.0" }, // Victreebel
  { id: 80, patch: "1.0", hasMega: true }, // Slowbro
  { id: 94, patch: "1.0", hasMega: true }, // Gengar
  { id: 115, patch: "1.0", hasMega: true }, // Kangaskhan
  { id: 121, patch: "1.0" }, // Starmie
  { id: 127, patch: "1.0", hasMega: true }, // Pinsir
  { id: 128, patch: "1.0" }, // Tauros
  { id: 130, patch: "1.0", hasMega: true }, // Gyarados
  { id: 132, patch: "1.0" }, // Ditto
  { id: 134, patch: "1.0" }, // Vaporeon
  { id: 135, patch: "1.0" }, // Jolteon
  { id: 136, patch: "1.0" }, // Flareon
  { id: 142, patch: "1.0", hasMega: true }, // Aerodactyl
  { id: 143, patch: "1.0" }, // Snorlax
  { id: 149, patch: "1.0" }, // Dragonite
  { id: 154, patch: "1.0" }, // Meganium
  { id: 157, patch: "1.0" }, // Typhlosion
  { id: 160, patch: "1.0" }, // Feraligatr
  { id: 169, patch: "1.0" }, // Crobat
  { id: 181, patch: "1.0", hasMega: true }, // Ampharos
  { id: 186, patch: "1.0" }, // Politoed
  { id: 196, patch: "1.0" }, // Espeon
  { id: 197, patch: "1.0" }, // Umbreon
  { id: 208, patch: "1.0", hasMega: true }, // Steelix
  { id: 212, patch: "1.0", hasMega: true }, // Scizor
  { id: 214, patch: "1.0", hasMega: true }, // Heracross
  { id: 248, patch: "1.0", hasMega: true }, // Tyranitar
  { id: 282, patch: "1.0", hasMega: true }, // Gardevoir
  { id: 302, patch: "1.0", hasMega: true }, // Sableye
  { id: 306, patch: "1.0", hasMega: true }, // Aggron
  { id: 308, patch: "1.0", hasMega: true }, // Medicham
  { id: 310, patch: "1.0", hasMega: true }, // Manectric
  { id: 334, patch: "1.0", hasMega: true }, // Altaria
  { id: 351, patch: "1.0" }, // Castform
  { id: 359, patch: "1.0", hasMega: true }, // Absol (Mega Absol Z)
  { id: 389, patch: "1.0" }, // Torterra
  { id: 392, patch: "1.0" }, // Infernape
  { id: 395, patch: "1.0" }, // Empoleon
  { id: 407, patch: "1.0" }, // Roserade
  { id: 445, patch: "1.0", hasMega: true }, // Garchomp (Mega Garchomp Z)
  { id: 448, patch: "1.0", hasMega: true }, // Lucario (Mega Lucario Z)
  { id: 461, patch: "1.0" }, // Weavile
  { id: 468, patch: "1.0" }, // Togekiss
  { id: 475, patch: "1.0", hasMega: true }, // Gallade
  { id: 479, patch: "1.0" }, // Rotom
  { id: 500, patch: "1.0" }, // Emboar
  { id: 510, patch: "1.0" }, // Liepard
  { id: 531, patch: "1.0", hasMega: true }, // Audino
  { id: 563, patch: "1.0" }, // Cofagrigus
  { id: 609, patch: "1.0" }, // Chandelure
  { id: 635, patch: "1.0" }, // Hydreigon
  { id: 663, patch: "1.0" }, // Talonflame
  { id: 666, patch: "1.0" }, // Vivillon
  { id: 676, patch: "1.0" }, // Furfrou
  { id: 681, patch: "1.0" }, // Aegislash
  { id: 685, patch: "1.0" }, // Slurpuff
  { id: 700, patch: "1.0" }, // Sylveon
  { id: 727, patch: "1.0" }, // Incineroar
  { id: 778, patch: "1.0" }, // Mimikyu
  { id: 780, patch: "1.0" }, // Drampa
  { id: 823, patch: "1.0" }, // Corviknight
  { id: 1018, patch: "1.0" }, // Archaludon
];

export const CHAMPIONS_ROSTER_MAP = new Map<number, ChampionsRosterEntry>(
  CHAMPIONS_ROSTER.map((entry) => [entry.id, entry])
);

export interface PatchNoteBlock {
  version: string;
  regulation: string;
  date: Record<"pt" | "en" | "es" | "ja", string>;
  highlights: Record<"pt" | "en" | "es" | "ja", string[]>;
}

/**
 * Patch Notes summary referencing https://www.serebii.net/pokemonchampions/patch.shtml
 */
export const CHAMPIONS_PATCH_NOTES: PatchNoteBlock[] = [
  {
    version: "1.3.0",
    regulation: "Regulation M-D",
    date: {
      pt: "2 de dezembro de 2026",
      en: "December 2, 2026",
      es: "2 de diciembre de 2026",
      ja: "2026年12月2日",
    },
    highlights: {
      pt: [
        "24 novos Pokémon adicionados ao formato ranqueado, incluindo os Regis, Latias, Latios, Heatran, Espadas da Justiça, Dondozo, Tatsugiri e Greninja (Battle Bond).",
        "4 novas Mega Evoluções: Mega Heatran, Mega Latias, Mega Latios e Mega Tatsugiri.",
        "Itens retornando: Choice Band, Choice Specs e Assault Vest.",
        "Ajustes em golpes: Rock Slide (precisão 90% → 95%, recuo 30% → 20%), Screech e Metal Sound (85% → 100%), Steel Wing e Frost Breath (90% → 100%).",
        "Ajustes em habilidades: Flash Fire agora mantém o bônus 'Fire Boost' após Mega Evoluir; Stalwart agora ignora Substitute. (No Champions: Toxic Boost 2.0×, Unseen Fist 25% em Protect, Healer 50%, Run Away ativa em batalha.)",
        "Novos golpes no movepool: Psych Up em 18 Pokémon, Slack Off (Emboar), Roost (Beedrill, Hydreigon), Tailwind (Emolga), Wonder Room (Umbreon) e Play Rough nas 7 Eeveelutions.",
        "Balanceamento em Dondozo (perdeu Yawn e Fissure; Commander atualizado).",
      ],
      en: [
        "24 new Pokémon added to ranked play, including the Regis, Latias, Latios, Heatran, Swords of Justice, Dondozo, Tatsugiri, and Battle Bond Greninja.",
        "4 new Mega Evolutions: Mega Heatran, Mega Latias, Mega Latios, and Mega Tatsugiri.",
        "Returning competitive items: Choice Band, Choice Specs, and Assault Vest.",
        "Move adjustments: Rock Slide (accuracy 90% → 95%, flinch 30% → 20%), Screech & Metal Sound (85% → 100%), Steel Wing & Frost Breath (90% → 100%).",
        "Ability adjustments: Flash Fire keeps its 'Fire Boost' status through Mega Evolution; Stalwart now ignores Substitute. (Champions baseline: Toxic Boost 2.0×, Unseen Fist 25% vs Protect, Healer 50%, Run Away active in battle.)",
        "Movepool additions: Psych Up (18 Pokémon), Slack Off (Emboar), Roost (Beedrill, Hydreigon), Tailwind (Emolga), Wonder Room (Umbreon), and Play Rough (all 7 Eeveelutions).",
        "Dondozo adjustments (removed Yawn and Fissure; Commander mechanics updated).",
      ],
      es: [
        "24 nuevos Pokémon añadidos al competitivo, incluyendo los Regis, Latias, Latios, Heatran, Espadas de la Justicia, Dondozo, Tatsugiri y Greninja (Battle Bond).",
        "4 nuevas Megaevoluciones: Mega Heatran, Mega Latias, Mega Latios y Mega Tatsugiri.",
        "Objetos que regresan: Choice Band, Choice Specs y Assault Vest.",
        "Ajustes de movimientos: Rock Slide (precisión 90% → 95%, retroceso 30% → 20%), Screech y Metal Sound (85% → 100%), Steel Wing y Frost Breath (90% → 100%).",
        "Ajustes de habilidades: Flash Fire mantiene 'Fire Boost' al Megaevolucionar; Stalwart ignora Sustituto. (Base Champions: Toxic Boost 2.0×, Unseen Fist 25% vs Protección, Healer 50%, Run Away activa en combate.)",
        "Nuevos movimientos: Psych Up (18 Pokémon), Slack Off (Emboar), Roost (Beedrill, Hydreigon), Tailwind (Emolga), Wonder Room (Umbreon) y Play Rough (7 Eeveeluciones).",
        "Ajustes a Dondozo (eliminados Yawn y Fissure; mecánica de Commander actualizada).",
      ],
      ja: [
        "レジ系、ラティアス、ラティオス、ヒードラン、三闘、ヘイラッシャ、シャリタツ、きずなへんげゲッコウガなど24匹が新たに参戦。",
        "新メガシンカ4種：メガヒードラン、メガラティアス、メガラティオス、メガシャリタツ。",
        "こだわりハチマキ、こだわりメガネ、とつげきチョッキなどの持ち物が復活。",
        "技調整：いわなだれ（命中90%→95%、ひるみ30%→20%）、いやなおと・きんぞくおん（85%→100%）、はがねのつばさ・こおりのいぶき（90%→100%）。",
        "特性調整：もらいび（メガ後も維持）、すじがねいり（みがわり貫通）。Champions仕様：どくぼうそう2.0倍、ふかしのこぶし25%、いやしのこころ50%、にげあし対戦中発動。",
        "習得技追加：じこあんじ（18匹）、なまける（エンブオー）、はねやすめ（スピアー、サザンドラ）、おいかぜ（エモンガ）、ワンダールーム（ブラッキー）、じゃれつく（ブイズ7種）。",
        "ヘイラッシャ調整（あくび・じわれ削除、しれいとうの仕様変更）。",
      ],
    },
  },
  {
    version: "1.2.0",
    regulation: "Regulation M-C",
    date: {
      pt: "9 de setembro de 2026",
      en: "September 9, 2026",
      es: "9 de septiembre de 2026",
      ja: "2026年9月9日",
    },
    highlights: {
      pt: [
        "Adições de destaque: Rillaboom, Cinderace, Inteleon, Indeedee, Salamence, Golisopod, Baxcalibur, Wigglytuff, Persian, Farfetch'd, Mr. Mime, Swalot e outros.",
        "Novas Mega Evoluções: Mega Salamence, Mega Golisopod, Mega Baxcalibur, Mega Absol Z, Mega Garchomp Z e Mega Lucario Z.",
        "Redução de PP: Wish e Strength Sap passaram de 12 para 8 PP.",
        "Ajustes de movepool: Politoed perdeu Pound; Archaludon perdeu Mirror Coat e Metal Burst.",
        "Novo Battle Log e melhorias de desempenho.",
      ],
      en: [
        "Notable additions: Rillaboom, Cinderace, Inteleon, Indeedee, Salamence, Golisopod, Baxcalibur, Wigglytuff, Persian, Farfetch'd, Mr. Mime, Swalot, and more.",
        "New Mega Evolutions: Mega Salamence, Mega Golisopod, Mega Baxcalibur, Mega Absol Z, Mega Garchomp Z, and Mega Lucario Z.",
        "PP reductions: Wish and Strength Sap lowered from 12 to 8 PP.",
        "Movepool removals: Politoed lost Pound; Archaludon lost Mirror Coat and Metal Burst.",
        "Added Battle Log feature and performance improvements.",
      ],
      es: [
        "Añadidos destacados: Rillaboom, Cinderace, Inteleon, Indeedee, Salamence, Golisopod, Baxcalibur, Wigglytuff, Persian, Farfetch'd, Mr. Mime, Swalot y más.",
        "Nuevas Megaevoluciones: Mega Salamence, Mega Golisopod, Mega Baxcalibur, Mega Absol Z, Mega Garchomp Z y Mega Lucario Z.",
        "Reducción de PP: Wish y Strength Sap pasan de 12 a 8 PP.",
        "Cambios de movepool: Politoed pierde Pound; Archaludon pierde Mirror Coat y Metal Burst.",
        "Nuevo registro de combate (Battle Log) y mejoras de rendimiento.",
      ],
      ja: [
        "主な追加：ゴリランダー、エースバーン、インテレオン、イエッサン、ボーマンダ、グソクムシャ、セグレイブ、プクリン、ペルシアン、カモネギ、バリヤードなど。",
        "新メガシンカ：メガボーマンダ、メガグソクムシャ、メガセグレイブ、メガアブソルZ、メガガブリアスZ、メガルカリオZ。",
        "PP調整：ねがいごと・ちからをすいとるが12から8に減少。",
        "技削除：ニョロトノのはたく、ブリジュラスのミラーコートとメタルバーストを削除。",
        "バトルログ機能の追加とパフォーマンス改善。",
      ],
    },
  },
  {
    version: "1.1.0",
    regulation: "Regulation M-B",
    date: {
      pt: "17 de junho de 2026",
      en: "June 17, 2026",
      es: "17 de junio de 2026",
      ja: "2026年6月17日",
    },
    highlights: {
      pt: [
        "Lançamento mobile (iOS e Android) junto com o início da Regulation M-B.",
        "22 novos Pokémon adicionados: Sceptile, Blaziken, Swampert, Mawile, Metagross, Staraptor, Scolipede, Scrafty, Grimmsnarl, Annihilape, Gholdengo e mais.",
        "Novas Mega Evoluções: Mega Raichu X, Mega Raichu Y, Mega Sceptile, Mega Blaziken, Mega Swampert, Mega Mawile, Mega Metagross e outras.",
      ],
      en: [
        "Global mobile launch (iOS & Android) alongside Regulation M-B.",
        "22 newly added Pokémon: Sceptile, Blaziken, Swampert, Mawile, Metagross, Staraptor, Scolipede, Scrafty, Grimmsnarl, Annihilape, Gholdengo, and more.",
        "New Mega Evolutions: Mega Raichu X, Mega Raichu Y, Mega Sceptile, Mega Blaziken, Mega Swampert, Mega Mawile, Mega Metagross, and more.",
      ],
      es: [
        "Lanzamiento móvil global (iOS y Android) junto con Regulation M-B.",
        "22 nuevos Pokémon: Sceptile, Blaziken, Swampert, Mawile, Metagross, Staraptor, Scolipede, Scrafty, Grimmsnarl, Annihilape, Gholdengo y más.",
        "Nuevas Megaevoluciones: Mega Raichu X, Mega Raichu Y, Mega Sceptile, Mega Blaziken, Mega Swampert, Mega Mawile, Mega Metagross y otras.",
      ],
      ja: [
        "モバイル版（iOS / Android）配信開始とともにレギュレーションM-B開幕。",
        "22匹追加：ジュカイン、バシャーモ、ラグラージ、クチート、メタグロス、ムクホーク、ペンドラー、ズルズキン、オーロンゲ、コノヨザル、サーフゴー等。",
        "新メガシンカ：メガライチュウX/Y、メガジュカイン、メガバシャーモ、メガラグラージ、メガクチート、メガメタグロス等。",
      ],
    },
  },
];
