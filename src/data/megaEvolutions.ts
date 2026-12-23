export interface MegaFormDef {
  id: number;
  name: string;
  displayName: string;
  stoneSlug?: string;
  stoneName: string;
  /** Special condition when no Mega Stone is held (e.g. Rayquaza's Dragon Ascent) */
  specialCondition?: string;
}

/**
 * Complete registry of Mega Evolutions mapped by base Pokédex species ID.
 * Verified against PokéAPI variety IDs (both classic Gen 6 and newer Champions / Z-A forms).
 */
export const MEGA_FORMS_BY_SPECIES: Record<number, MegaFormDef[]> = {
  // === Classic Gen 6 Mega Evolutions ===
  3: [{ id: 10033, name: "venusaur-mega", displayName: "Mega Venusaur", stoneSlug: "venusaurite", stoneName: "Venusaurite" }],
  6: [
    { id: 10034, name: "charizard-mega-x", displayName: "Mega Charizard X", stoneSlug: "charizardite-x", stoneName: "Charizardite X" },
    { id: 10035, name: "charizard-mega-y", displayName: "Mega Charizard Y", stoneSlug: "charizardite-y", stoneName: "Charizardite Y" },
  ],
  9: [{ id: 10036, name: "blastoise-mega", displayName: "Mega Blastoise", stoneSlug: "blastoisinite", stoneName: "Blastoisinite" }],
  15: [{ id: 10090, name: "beedrill-mega", displayName: "Mega Beedrill", stoneSlug: "beedrillite", stoneName: "Beedrillite" }],
  18: [{ id: 10073, name: "pidgeot-mega", displayName: "Mega Pidgeot", stoneSlug: "pidgeotite", stoneName: "Pidgeotite" }],
  65: [{ id: 10037, name: "alakazam-mega", displayName: "Mega Alakazam", stoneSlug: "alakazite", stoneName: "Alakazite" }],
  80: [{ id: 10071, name: "slowbro-mega", displayName: "Mega Slowbro", stoneSlug: "slowbronite", stoneName: "Slowbronite" }],
  94: [{ id: 10038, name: "gengar-mega", displayName: "Mega Gengar", stoneSlug: "gengarite", stoneName: "Gengarite" }],
  115: [{ id: 10039, name: "kangaskhan-mega", displayName: "Mega Kangaskhan", stoneSlug: "kangaskhanite", stoneName: "Kangaskhanite" }],
  127: [{ id: 10040, name: "pinsir-mega", displayName: "Mega Pinsir", stoneSlug: "pinsirite", stoneName: "Pinsirite" }],
  130: [{ id: 10041, name: "gyarados-mega", displayName: "Mega Gyarados", stoneSlug: "gyaradosite", stoneName: "Gyaradosite" }],
  142: [{ id: 10042, name: "aerodactyl-mega", displayName: "Mega Aerodactyl", stoneSlug: "aerodactylite", stoneName: "Aerodactylite" }],
  150: [
    { id: 10043, name: "mewtwo-mega-x", displayName: "Mega Mewtwo X", stoneSlug: "mewtwonite-x", stoneName: "Mewtwonite X" },
    { id: 10044, name: "mewtwo-mega-y", displayName: "Mega Mewtwo Y", stoneSlug: "mewtwonite-y", stoneName: "Mewtwonite Y" },
  ],
  181: [{ id: 10045, name: "ampharos-mega", displayName: "Mega Ampharos", stoneSlug: "ampharosite", stoneName: "Ampharosite" }],
  208: [{ id: 10072, name: "steelix-mega", displayName: "Mega Steelix", stoneSlug: "steelixite", stoneName: "Steelixite" }],
  212: [{ id: 10046, name: "scizor-mega", displayName: "Mega Scizor", stoneSlug: "scizorite", stoneName: "Scizorite" }],
  214: [{ id: 10047, name: "heracross-mega", displayName: "Mega Heracross", stoneSlug: "heracronite", stoneName: "Heracronite" }],
  229: [{ id: 10048, name: "houndoom-mega", displayName: "Mega Houndoom", stoneSlug: "houndoominite", stoneName: "Houndoominite" }],
  248: [{ id: 10049, name: "tyranitar-mega", displayName: "Mega Tyranitar", stoneSlug: "tyranitarite", stoneName: "Tyranitarite" }],
  254: [{ id: 10065, name: "sceptile-mega", displayName: "Mega Sceptile", stoneSlug: "sceptilite", stoneName: "Sceptilite" }],
  257: [{ id: 10050, name: "blaziken-mega", displayName: "Mega Blaziken", stoneSlug: "blazikenite", stoneName: "Blazikenite" }],
  260: [{ id: 10064, name: "swampert-mega", displayName: "Mega Swampert", stoneSlug: "swampertite", stoneName: "Swampertite" }],
  282: [{ id: 10051, name: "gardevoir-mega", displayName: "Mega Gardevoir", stoneSlug: "gardevoirite", stoneName: "Gardevoirite" }],
  302: [{ id: 10066, name: "sableye-mega", displayName: "Mega Sableye", stoneSlug: "sablenite", stoneName: "Sablenite" }],
  303: [{ id: 10052, name: "mawile-mega", displayName: "Mega Mawile", stoneSlug: "mawilite", stoneName: "Mawilite" }],
  306: [{ id: 10053, name: "aggron-mega", displayName: "Mega Aggron", stoneSlug: "aggronite", stoneName: "Aggronite" }],
  308: [{ id: 10054, name: "medicham-mega", displayName: "Mega Medicham", stoneSlug: "medichamite", stoneName: "Medichamite" }],
  310: [{ id: 10055, name: "manectric-mega", displayName: "Mega Manectric", stoneSlug: "manectite", stoneName: "Manectite" }],
  319: [{ id: 10070, name: "sharpedo-mega", displayName: "Mega Sharpedo", stoneSlug: "sharpedonite", stoneName: "Sharpedonite" }],
  323: [{ id: 10087, name: "camerupt-mega", displayName: "Mega Camerupt", stoneSlug: "cameruptite", stoneName: "Cameruptite" }],
  334: [{ id: 10067, name: "altaria-mega", displayName: "Mega Altaria", stoneSlug: "altarianite", stoneName: "Altarianite" }],
  354: [{ id: 10056, name: "banette-mega", displayName: "Mega Banette", stoneSlug: "banettite", stoneName: "Banettite" }],
  359: [
    { id: 10057, name: "absol-mega", displayName: "Mega Absol", stoneSlug: "absolite", stoneName: "Absolite" },
    { id: 10307, name: "absol-mega-z", displayName: "Mega Absol Z", stoneSlug: "absolite-z", stoneName: "Absolite Z" },
  ],
  362: [{ id: 10074, name: "glalie-mega", displayName: "Mega Glalie", stoneSlug: "glalitite", stoneName: "Glalitite" }],
  373: [{ id: 10089, name: "salamence-mega", displayName: "Mega Salamence", stoneSlug: "salamencite", stoneName: "Salamencite" }],
  376: [{ id: 10076, name: "metagross-mega", displayName: "Mega Metagross", stoneSlug: "metagrossite", stoneName: "Metagrossite" }],
  380: [{ id: 10062, name: "latias-mega", displayName: "Mega Latias", stoneSlug: "latiasite", stoneName: "Latiasite" }],
  381: [{ id: 10063, name: "latios-mega", displayName: "Mega Latios", stoneSlug: "latiosite", stoneName: "Latiosite" }],
  384: [{ id: 10079, name: "rayquaza-mega", displayName: "Mega Rayquaza", stoneName: "Dragon Ascent", specialCondition: "Dragon Ascent" }],
  428: [{ id: 10088, name: "lopunny-mega", displayName: "Mega Lopunny", stoneSlug: "lopunnite", stoneName: "Lopunnite" }],
  445: [
    { id: 10058, name: "garchomp-mega", displayName: "Mega Garchomp", stoneSlug: "garchompite", stoneName: "Garchompite" },
    { id: 10309, name: "garchomp-mega-z", displayName: "Mega Garchomp Z", stoneSlug: "garchompite-z", stoneName: "Garchompite Z" },
  ],
  448: [
    { id: 10059, name: "lucario-mega", displayName: "Mega Lucario", stoneSlug: "lucarionite", stoneName: "Lucarionite" },
    { id: 10310, name: "lucario-mega-z", displayName: "Mega Lucario Z", stoneSlug: "lucarionite-z", stoneName: "Lucarionite Z" },
  ],
  460: [{ id: 10060, name: "abomasnow-mega", displayName: "Mega Abomasnow", stoneSlug: "abomasite", stoneName: "Abomasite" }],
  475: [{ id: 10068, name: "gallade-mega", displayName: "Mega Gallade", stoneSlug: "galladite", stoneName: "Galladite" }],
  531: [{ id: 10069, name: "audino-mega", displayName: "Mega Audino", stoneSlug: "audinite", stoneName: "Audinite" }],
  719: [{ id: 10075, name: "diancie-mega", displayName: "Mega Diancie", stoneSlug: "diancite", stoneName: "Diancite" }],

  // === Newer Champions / Z-A Mega Evolutions ===
  26: [
    { id: 10304, name: "raichu-mega-x", displayName: "Mega Raichu X", stoneSlug: "raichunite-x", stoneName: "Raichunite X" },
    { id: 10305, name: "raichu-mega-y", displayName: "Mega Raichu Y", stoneSlug: "raichunite-y", stoneName: "Raichunite Y" },
  ],
  36: [{ id: 10278, name: "clefable-mega", displayName: "Mega Clefable", stoneSlug: "clefablite", stoneName: "Clefablite" }],
  71: [{ id: 10279, name: "victreebel-mega", displayName: "Mega Victreebel", stoneSlug: "victreebelite", stoneName: "Victreebelite" }],
  121: [{ id: 10280, name: "starmie-mega", displayName: "Mega Starmie", stoneSlug: "starminite", stoneName: "Starminite" }],
  149: [{ id: 10281, name: "dragonite-mega", displayName: "Mega Dragonite", stoneSlug: "dragoninite", stoneName: "Dragoninite" }],
  154: [{ id: 10282, name: "meganium-mega", displayName: "Mega Meganium", stoneSlug: "meganiumite", stoneName: "Meganiumite" }],
  160: [{ id: 10283, name: "feraligatr-mega", displayName: "Mega Feraligatr", stoneSlug: "feraligatrite", stoneName: "Feraligatrite" }],
  227: [{ id: 10284, name: "skarmory-mega", displayName: "Mega Skarmory", stoneSlug: "skarmoryite", stoneName: "Skarmoryite" }],
  358: [{ id: 10306, name: "chimecho-mega", displayName: "Mega Chimecho", stoneSlug: "chimechonite", stoneName: "Chimechonite" }],
  398: [{ id: 10308, name: "staraptor-mega", displayName: "Mega Staraptor", stoneSlug: "staraptorite", stoneName: "Staraptorite" }],
  478: [{ id: 10285, name: "froslass-mega", displayName: "Mega Froslass", stoneSlug: "froslassite", stoneName: "Froslassite" }],
  485: [{ id: 10311, name: "heatran-mega", displayName: "Mega Heatran", stoneSlug: "heatranite", stoneName: "Heatranite" }],
  491: [{ id: 10312, name: "darkrai-mega", displayName: "Mega Darkrai", stoneSlug: "darkranite", stoneName: "Darkranite" }],
  500: [{ id: 10286, name: "emboar-mega", displayName: "Mega Emboar", stoneSlug: "emboarite", stoneName: "Emboarite" }],
  530: [{ id: 10287, name: "excadrill-mega", displayName: "Mega Excadrill", stoneSlug: "excadrillite", stoneName: "Excadrillite" }],
  545: [{ id: 10288, name: "scolipede-mega", displayName: "Mega Scolipede", stoneSlug: "scolipedite", stoneName: "Scolipedite" }],
  560: [{ id: 10289, name: "scrafty-mega", displayName: "Mega Scrafty", stoneSlug: "scraftynite", stoneName: "Scraftynite" }],
  604: [{ id: 10290, name: "eelektross-mega", displayName: "Mega Eelektross", stoneSlug: "eelektrossite", stoneName: "Eelektrossite" }],
  609: [{ id: 10291, name: "chandelure-mega", displayName: "Mega Chandelure", stoneSlug: "chandelurite", stoneName: "Chandelurite" }],
  623: [{ id: 10313, name: "golurk-mega", displayName: "Mega Golurk", stoneSlug: "golurkite", stoneName: "Golurkite" }],
  652: [{ id: 10292, name: "chesnaught-mega", displayName: "Mega Chesnaught", stoneSlug: "chesnaughtite", stoneName: "Chesnaughtite" }],
  655: [{ id: 10293, name: "delphox-mega", displayName: "Mega Delphox", stoneSlug: "delphoxite", stoneName: "Delphoxite" }],
  658: [{ id: 10294, name: "greninja-mega", displayName: "Mega Greninja", stoneSlug: "greninjite", stoneName: "Greninjite" }],
  668: [{ id: 10295, name: "pyroar-mega", displayName: "Mega Pyroar", stoneSlug: "pyroarite", stoneName: "Pyroarite" }],
  670: [{ id: 10296, name: "floette-mega", displayName: "Mega Floette", stoneSlug: "floettite", stoneName: "Floettite" }],
  678: [
    { id: 10314, name: "meowstic-male-mega", displayName: "Mega Meowstic", stoneSlug: "meowsticite", stoneName: "Meowsticite" },
  ],
  687: [{ id: 10297, name: "malamar-mega", displayName: "Mega Malamar", stoneSlug: "malamarite", stoneName: "Malamarite" }],
  689: [{ id: 10298, name: "barbaracle-mega", displayName: "Mega Barbaracle", stoneSlug: "barbaracite", stoneName: "Barbaracite" }],
  691: [{ id: 10299, name: "dragalge-mega", displayName: "Mega Dragalge", stoneSlug: "dragalgite", stoneName: "Dragalgite" }],
  701: [{ id: 10300, name: "hawlucha-mega", displayName: "Mega Hawlucha", stoneSlug: "hawluchanite", stoneName: "Hawluchanite" }],
  718: [{ id: 10301, name: "zygarde-mega", displayName: "Mega Zygarde", stoneSlug: "zygardite", stoneName: "Zygardite" }],
  740: [{ id: 10315, name: "crabominable-mega", displayName: "Mega Crabominable", stoneSlug: "crabominablite", stoneName: "Crabominablite" }],
  768: [{ id: 10316, name: "golisopod-mega", displayName: "Mega Golisopod", stoneSlug: "golisopodite", stoneName: "Golisopodite" }],
  780: [{ id: 10302, name: "drampa-mega", displayName: "Mega Drampa", stoneSlug: "drampanite", stoneName: "Drampanite" }],
  801: [{ id: 10317, name: "magearna-mega", displayName: "Mega Magearna", stoneSlug: "magearnite", stoneName: "Magearnite" }],
  807: [{ id: 10319, name: "zeraora-mega", displayName: "Mega Zeraora", stoneSlug: "zeraorite", stoneName: "Zeraorite" }],
  870: [{ id: 10303, name: "falinks-mega", displayName: "Mega Falinks", stoneSlug: "falinksite", stoneName: "Falinksite" }],
  952: [{ id: 10320, name: "scovillain-mega", displayName: "Mega Scovillain", stoneSlug: "scovillainite", stoneName: "Scovillainite" }],
  970: [{ id: 10321, name: "glimmora-mega", displayName: "Mega Glimmora", stoneSlug: "glimmorite", stoneName: "Glimmorite" }],
  978: [{ id: 10322, name: "tatsugiri-curly-mega", displayName: "Mega Tatsugiri", stoneSlug: "tatsugirinite", stoneName: "Tatsugirinite" }],
  998: [{ id: 10325, name: "baxcalibur-mega", displayName: "Mega Baxcalibur", stoneSlug: "baxcalibrite", stoneName: "Baxcalibrite" }],
};

export function getMegaFormsForSpecies(speciesId: number): MegaFormDef[] {
  return MEGA_FORMS_BY_SPECIES[speciesId] ?? [];
}

/** Resolve base species ID from a Mega variety ID */
const MEGA_ID_TO_BASE = new Map<number, { baseId: number; def: MegaFormDef }>();
for (const [baseIdStr, list] of Object.entries(MEGA_FORMS_BY_SPECIES)) {
  const baseId = Number(baseIdStr);
  for (const def of list) {
    MEGA_ID_TO_BASE.set(def.id, { baseId, def });
  }
}

export function getMegaMetaById(id: number): { baseId: number; def: MegaFormDef } | null {
  return MEGA_ID_TO_BASE.get(id) ?? null;
}

export function formatMegaDisplayName(slug: string): string {
  const parts = slug.split("-");
  const megaIdx = parts.indexOf("mega");
  if (megaIdx === -1) {
    return parts.map((p) => p.charAt(0).toUpperCase() + p.slice(1)).join(" ");
  }
  const base = parts
    .slice(0, megaIdx)
    .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
    .join(" ");
  const suffix = parts
    .slice(megaIdx + 1)
    .map((p) => (p.length === 1 ? p.toUpperCase() : p.charAt(0).toUpperCase() + p.slice(1)))
    .join(" ");
  return suffix ? `Mega ${base} ${suffix}` : `Mega ${base}`;
}
