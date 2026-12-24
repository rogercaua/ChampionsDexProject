import type { Language } from "../i18n/translations";
import type { MoveCategory } from "./damageData";

export interface RawPokeApiMoveMeta {
  ailment?: { name: string } | null;
  ailment_chance?: number | null;
  flinch_chance?: number | null;
  stat_chance?: number | null;
  crit_rate?: number | null;
  drain?: number | null;
  healing?: number | null;
  min_hits?: number | null;
  max_hits?: number | null;
}

export interface RawPokeApiStatChange {
  change: number;
  stat: { name: string };
}

/**
 * Curated Brazilian Portuguese descriptions for popular, starter, TM, and competitive moves.
 */
export const MOVE_DESC_PT: Record<string, string> = {
  // === Starter / Bulbasaur / Classic Level-Up Moves ===
  tackle: "Investida física direta sem efeito adicional.",
  scratch: "Arranha o alvo com garras afiadas. Sem efeito adicional.",
  pound: "Golpeia o alvo com a cauda ou patas. Sem efeito adicional.",
  growl: "Reduz o Ataque do alvo em 1 estágio.",
  "tail-whip": "Reduz a Defesa do alvo em 1 estágio.",
  leer: "Reduz a Defesa do alvo em 1 estágio.",
  "vine-whip": "Chicoteia o alvo com cipós. Sem efeito adicional.",
  growth: "Aumenta Ataque e Atq. Esp. em 1 estágio (+2 estágios sob sol forte).",
  "leech-seed": "Planta sementes no alvo, drenando 1/8 do HP máximo dele por turno para curar você.",
  "razor-leaf": "Dispara folhas cortantes com alta taxa de acerto crítico.",
  "poison-powder": "Envenena o alvo.",
  "sleep-powder": "Coloca o alvo para dormir.",
  "stun-spore": "Paralisa o alvo.",
  "seed-bomb": "Dispara uma chuva de sementes explosivas. Causa dano normal sem efeito adicional.",
  "take-down": "Investida poderosa; o usuário sofre 1/4 do dano causado como recuo.",
  "sweet-scent": "Reduz a Evasão do alvo em 2 estágios.",
  synthesis: "Recupera 50% do HP máximo (66% sob sol forte; 25% sob chuva, areia ou neve).",
  "worry-seed": "Muda a habilidade do alvo para Insomnia, impedindo-o de dormir.",
  "power-whip": "Golpe físico violento com cipós. Sem efeito adicional.",
  "solar-beam": "Carrega 1 turno antes de atacar (instantâneo sob sol forte). Poder cai pela metade na chuva ou areia.",
  "petal-blizzard": "Tempestade de pétalas que atinge todos os Pokémon ao redor.",
  "petal-dance": "Ataca por 2 a 3 turnos seguidos e depois deixa o usuário confuso.",
  "double-edge": "Investida imprudente; o usuário sofre 1/3 do dano causado como recuo.",

  // === Competitive OU / Random Battle Staples ===
  earthquake: "Causa dano pesado em área. Dobra o poder contra alvos usando Dig.",
  "close-combat": "Causa dano altíssimo, mas reduz a Defesa e Def. Esp. do usuário em 1 estágio.",
  "ice-spinner": "Golpe físico de gelo que remove qualquer Terreno ativo no campo.",
  "rapid-spin": "Aumenta a Velocidade do usuário em 1 estágio e remove armadilhas do seu lado do campo.",
  "make-it-rain": "Atinge os oponentes com moedas de ouro e reduz o Atq. Esp. do usuário em 1 estágio.",
  "shadow-ball": "Tem 20% de chance de reduzir a Def. Esp. do alvo em 1 estágio.",
  "nasty-plot": "Aumenta o Atq. Esp. do usuário em 2 estágios.",
  recover: "Recupera 50% do HP máximo do usuário.",
  roost: "Recupera 50% do HP máximo e remove temporariamente o tipo Voador neste turno.",
  "soft-boiled": "Recupera 50% do HP máximo do usuário.",
  "slack-off": "Recupera 50% do HP máximo do usuário.",
  milk_drink: "Recupera 50% do HP máximo do usuário.",
  "milk-drink": "Recupera 50% do HP máximo do usuário.",
  moonlight: "Recupera 50% do HP máximo (66% no sol; 25% em outros climas).",
  "morning-sun": "Recupera 50% do HP máximo (66% no sol; 25% em outros climas).",
  "kowtow-cleave": "Golpe cortante sombrio que nunca erra o alvo.",
  "sucker-punch": "Prioridade +1. Funciona apenas se o oponente escolher um golpe de ataque neste turno.",
  "iron-head": "Tem 30% de chance de fazer o alvo recuar (flinch).",
  "swords-dance": "Aumenta o Ataque do usuário em 2 estágios.",
  "dragon-darts": "Dispara 2 projéteis consecutivos no mesmo turno.",
  "phantom-force": "Desaparece no 1º turno e ataca no 2º, atravessando Protect.",
  "u-turn": "Causa dano e troca o usuário imediatamente por outro Pokémon da equipe.",
  "volt-switch": "Causa dano elétrico e troca o usuário imediatamente por outro Pokémon da equipe.",
  "flip-turn": "Causa dano de água e troca o usuário imediatamente por outro Pokémon da equipe.",
  "parting-shot": "Reduz Ataque e Atq. Esp. do alvo em 1 estágio e troca o usuário de campo.",
  "chilly-reception": "Invoca neve por 5 turnos e troca o usuário por outro Pokémon da equipe.",
  thunderclap: "Prioridade +1. Funciona apenas se o oponente escolher um golpe de ataque neste turno.",
  "dragon-pulse": "Dispara uma onda de choque dracônica. Sem efeito adicional.",
  "calm-mind": "Aumenta o Atq. Esp. e a Def. Esp. do usuário em 1 estágio.",
  "draco-meteor": "Causa dano massivo, mas reduz o Atq. Esp. do usuário em 2 estágios.",
  overheat: "Causa dano massivo, mas reduz o Atq. Esp. do usuário em 2 estágios.",
  "leaf-storm": "Causa dano massivo, mas reduz o Atq. Esp. do usuário em 2 estágios.",
  "ice-beam": "Tem 10% de chance de congelar o alvo.",
  blizzard: "Tem 10% de chance de congelar o alvo. Nunca erra sob neve/granizo.",
  "earth-power": "Tem 10% de chance de reduzir a Def. Esp. do alvo em 1 estágio.",
  "freeze-dry": "Tem 10% de chance de congelar e é super efetivo (2×) contra o tipo Água.",
  "flash-cannon": "Tem 10% de chance de reduzir a Def. Esp. do alvo em 1 estágio.",
  toxic: "Envenena gravemente o alvo; o dano aumenta progressivamente a cada turno.",
  protect: "Prioridade +4. Protege o usuário contra golpes neste turno (falha mais se usado em sequência).",
  detect: "Prioridade +4. Protege o usuário contra golpes neste turno.",
  substitute: "Consome 25% do HP máximo para criar um boneco que absorve ataques e efeitos de status.",
  "knock-off": "Causa 1,5× de dano se o alvo segurar um item e remove esse item da batalha.",
  wish: "Recupera 50% do HP máximo do usuário para o Pokémon em campo no fim do próximo turno.",
  scald: "Tem 30% de chance de queimar o alvo e descongelar o usuário.",
  "bleakwind-storm": "Tem 30% de chance de reduzir a Velocidade do alvo em 1 estágio. Nunca erra na chuva.",
  hurricane: "Tem 30% de chance de confundir o alvo. Nunca erra na chuva.",
  "heat-wave": "Tem 10% de chance de queimar os alvos.",
  "focus-blast": "Tem 10% de chance de reduzir a Def. Esp. do alvo em 1 estágio.",
  "iron-defense": "Aumenta a Defesa do usuário em 2 estágios.",
  "body-press": "Usa a Defesa do usuário no lugar do Ataque para calcular o dano.",
  crunch: "Tem 20% de chance de reduzir a Defesa do alvo em 1 estágio.",
  "heavy-slam": "O poder aumenta quanto mais pesado o usuário for em relação ao alvo.",
  "ivy-cudgel": "Possui alta taxa de acerto crítico e muda de tipo conforme a máscara de Ogerpon.",
  "horn-leech": "Recupera 50% do dano causado ao alvo.",
  "play-rough": "Tem 10% de chance de reduzir o Ataque do alvo em 1 estágio.",
  moonblast: "Tem 30% de chance de reduzir o Atq. Esp. do alvo em 1 estágio.",
  "draining-kiss": "Recupera 75% do dano causado ao alvo.",
  "dragon-dance": "Aumenta o Ataque e a Velocidade do usuário em 1 estágio.",
  "quiver-dance": "Aumenta Atq. Esp., Def. Esp. e Velocidade do usuário em 1 estágio.",
  "bulk-up": "Aumenta o Ataque e a Defesa do usuário em 1 estágio.",
  "shell-smash": "Reduz Def e Def. Esp. em 1 estágio, mas aumenta Atk, Atq. Esp. e Vel. em 2 estágios.",
  "acrobatics": "Dobra o poder (55 → 110) se o usuário não estiver segurando nenhum item.",
  "stone-edge": "Possui alta taxa de acerto crítico.",
  "rock-slide": "Tem 30% de chance de fazer o alvo recuar (flinch).",
  "stealth-rock": "Espalha pedras pontiagudas que causam dano de tipo Pedra em oponentes que entrarem em campo.",
  spikes: "Espalha espinhos (até 3 camadas) que causam dano em oponentes terrestres ao entrar.",
  "toxic-spikes": "Espalha espinhos tóxicos que envenenam oponentes terrestres ao entrar em campo.",
  "sticky-web": "Cria uma teia que reduz a Velocidade em 1 estágio de oponentes terrestres ao entrar.",
  defog: "Remove barreiras e armadilhas do campo e reduz a Evasão do alvo em 1 estágio.",
  ruination: "Reduz o HP atual do alvo pela metade.",
  whirlwind: "Prioridade -6. Força o alvo a trocar por outro Pokémon aleatório da equipe.",
  roar: "Prioridade -6. Força o alvo a trocar por outro Pokémon aleatório da equipe.",
  "dragon-tail": "Prioridade -6. Causa dano e força o alvo a trocar por outro Pokémon.",
  "sludge-bomb": "Tem 30% de chance de envenenar o alvo.",
  "sludge-wave": "Tem 10% de chance de envenenar os alvos ao redor.",
  flamethrower: "Tem 10% de chance de queimar o alvo.",
  "fire-blast": "Tem 10% de chance de queimar o alvo.",
  "flare-blitz": "Tem 10% de chance de queimar o alvo; o usuário sofre 1/3 do dano causado como recuo.",
  "pyro-ball": "Tem 10% de chance de queimar o alvo.",
  "will-o-wisp": "Queima o alvo, causando dano contínuo e reduzindo seu dano físico pela metade.",
  "thunder-wave": "Paralisa o alvo, cortando sua Velocidade pela metade e podendo impedir sua ação.",
  thunderbolt: "Tem 10% de chance de paralisar o alvo.",
  thunder: "Tem 30% de chance de paralisar o alvo. Nunca erra sob chuva.",
  discharge: "Tem 30% de chance de paralisar todos os Pokémon ao redor.",
  "wild-charge": "O usuário sofre 1/4 do dano causado como recuo.",
  "grassy-glide": "Ganha prioridade +1 quando o Terreno Herbal (Grassy Terrain) está ativo.",
  "wood-hammer": "O usuário sofre 1/3 do dano causado como recuo.",
  "giga-drain": "Recupera 50% do dano causado ao alvo.",
  "energy-ball": "Tem 10% de chance de reduzir a Def. Esp. do alvo em 1 estágio.",
  "leaf-blade": "Possui alta taxa de acerto crítico.",
  "brave-bird": "O usuário sofre 1/3 do dano causado como recuo.",
  "air-slash": "Tem 30% de chance de fazer o alvo recuar (flinch).",
  "weather-ball": "Dobra o poder (50 → 100) e muda de tipo conforme o clima ativo.",
  "hydro-pump": "Jato de água de altíssima pressão. Sem efeito adicional.",
  surf: "Onda gigante que atinge todos os alvos ao redor. Sem efeito adicional.",
  liquidation: "Tem 20% de chance de reduzir a Defesa do alvo em 1 estágio.",
  "aqua-jet": "Prioridade +1. Ataca primeiro na rodada.",
  "wave-crash": "O usuário sofre 1/3 do dano causado como recuo.",
  "hydro-steam": "Recebe bônus de 1,5× sob sol forte em vez de sofrer penalidade.",
  "lava-plume": "Tem 30% de chance de queimar todos os alvos ao redor.",
  "rapid-fire": "Ataca rapidamente.",
  "mystical-fire": "Reduz o Atq. Esp. do alvo em 1 estágio.",
  psychic: "Tem 10% de chance de reduzir a Def. Esp. do alvo em 1 estágio.",
  psyshock: "Golpe especial que calcula o dano usando a Defesa física do alvo.",
  "future-sight": "Dispara um ataque psíquico que atinge o alvo 2 turnos depois.",
  "gunk-shot": "Tem 30% de chance de envenenar o alvo.",
  "high-jump-kick": "Se errar o alvo, o usuário perde metade do seu HP máximo.",
  "court-change": "Troca de lado todas as armadilhas e barreiras (Reflect, Light Screen, Hazards) do campo.",
  "toxic-thread": "Envenena o alvo e reduz sua Velocidade em 1 estágio.",
  "baneful-bunker": "Prioridade +4. Protege o usuário e envenena atacantes que fizerem contato.",
  haze: "Reseta todas as alterações de atributos de todos os Pokémon em campo.",
  "clear-smog": "Nunca erra e reseta todas as alterações de atributos do alvo.",
  "ceaseless-edge": "Possui alta taxa de acerto crítico e espalha uma camada de Spikes no campo adversário.",
  "razor-shell": "Tem 50% de chance de reduzir a Defesa do alvo em 1 estágio.",
  "sacred-sword": "Ignora alterações de Defesa e Evasão do alvo ao causar dano.",
  "bullet-punch": "Prioridade +1. Ataca primeiro na rodada.",
  "mach-punch": "Prioridade +1. Ataca primeiro na rodada.",
  "ice-shard": "Prioridade +1. Ataca primeiro na rodada.",
  "shadow-sneak": "Prioridade +1. Ataca primeiro na rodada.",
  "quick-attack": "Prioridade +1. Ataca primeiro na rodada.",
  "extreme-speed": "Prioridade +2. Ataca antes da maioria dos golpes de prioridade.",
  "fake-out": "Prioridade +3. Faz o alvo recuar (100%), mas só funciona no 1º turno em campo.",
  "drain-punch": "Recupera 50% do dano causado ao alvo.",
  "brick-break": "Quebra Reflect e Light Screen antes de causar dano.",
  "low-kick": "O poder aumenta conforme o peso do alvo.",
  "aura-sphere": "Dispara uma esfera de aura que nunca erra o alvo.",
  "dark-pulse": "Tem 20% de chance de fazer o alvo recuar (flinch).",
  "foul-play": "Calcula o dano usando o Ataque do alvo em vez do ataque do usuário.",
  "night-slash": "Possui alta taxa de acerto crítico.",
  "x-scissor": "Golpe cortante de inseto. Sem efeito adicional.",
  "bug-buzz": "Tem 10% de chance de reduzir a Def. Esp. do alvo em 1 estágio.",
  "leech-life": "Recupera 50% do dano causado ao alvo.",
  "shadow-claw": "Possui alta taxa de acerto crítico.",
  "poltergeist": "Causa dano pesado se o alvo estiver segurando um item; falha se não houver item.",
  "hex": "Dobra o poder (65 → 130) se o alvo estiver afetado por algum problema de status.",
  "outrage": "Ataca por 2 a 3 turnos seguidos e depois deixa o usuário confuso.",
  "dragon-claw": "Golpe físico dracônico direto. Sem efeito adicional.",
  "scale-shot": "Acerta 2 a 5 vezes, aumenta Velocidade em +1 e reduz Defesa em -1.",
  "icicle-crash": "Tem 30% de chance de fazer o alvo recuar (flinch).",
  "triple-axel": "Acerta até 3 vezes consecutivas com poder crescente (20, 40 e 60).",
  "dazzling-gleam": "Emite um clarão feérico que atinge todos os oponentes.",
  "trailblaze": "Causa dano e aumenta a Velocidade do usuário em 1 estágio.",
  "flame-charge": "Causa dano e aumenta a Velocidade do usuário em 1 estágio.",
  "venoshock": "Dobra o poder (65 → 130) se o alvo estiver envenenado.",
  "facade": "Dobra o poder (70 → 140) se o usuário estiver queimado, envenenado ou paralisado.",
  "hyper-beam": "Causa dano massivo, mas o usuário precisa descansar no turno seguinte.",
  "giga-impact": "Causa dano massivo, mas o usuário precisa descansar no turno seguinte.",
  "rest": "Recupera 100% do HP e cura status, mas faz o usuário dormir por 2 turnos.",
  "sleep-talk": "Usa aleatoriamente um dos outros golpes do usuário enquanto está dormindo.",
  "sunny-day": "Invoca sol forte por 5 turnos (fortalece Fogo e enfraquece Água).",
  "rain-dance": "Invoca chuva por 5 turnos (fortalece Água e enfraquece Fogo).",
  sandstorm: "Invoca tempestade de areia por 5 turnos (causa dano e aumenta Def. Esp. de Pedra).",
  snowscape: "Invoca neve por 5 turnos (aumenta a Defesa de Pokémon do tipo Gelo em 50%).",
  reflect: "Reduz o dano físico recebido pela equipe por 5 turnos.",
  "light-screen": "Reduz o dano especial recebido pela equipe por 5 turnos.",
  "aurora-veil": "Reduz dano físico e especial recebido por 5 turnos (só funciona sob neve/granizo).",
  "trick-room": "Inverte a ordem de Velocidade por 5 turnos: Pokémon mais lentos agem primeiro.",
  tailwind: "Dobra a Velocidade da sua equipe por 4 turnos.",
  taunt: "Impede o alvo de usar golpes de Status por 3 turnos.",
  encore: "Obriga o alvo a repetir seu último golpe usado por 3 turnos.",
  trick: "Troca o item segurado pelo usuário com o item do alvo.",
  switcheroo: "Troca o item segurado pelo usuário com o item do alvo.",
  "helping-hand": "Prioridade +5. Aumenta o poder do golpe do aliado em 50% neste turno.",
  "endure": "Prioridade +4. Garante que o usuário sobreviva ao turno com pelo menos 1 de HP.",
  "false-swipe": "Sempre deixa o alvo com pelo menos 1 de HP.",
  "charm": "Reduz o Ataque do alvo em 2 estágios.",
  "magical-leaf": "Dispara folhas mágicas que nunca erram o alvo.",
  "grass-knot": "O poder aumenta quanto mais pesado for o alvo.",
  "leaf-tornado": "Tem 30% de chance de reduzir a Precisão do alvo em 1 estágio.",
  "bullet-seed": "Dispara de 2 a 5 sementes no mesmo turno.",
  "body-slam": "Tem 30% de chance de paralisar o alvo.",
  "acid-spray": "Reduz a Def. Esp. do alvo em 2 estágios (100% de chance).",
  "amnesia": "Aumenta a Def. Esp. do usuário em 2 estágios.",
  "curse": "Para fantasmas, sacrifica 50% do HP para amaldiçoar o alvo; para outros, +1 Atk/Def e -1 Vel.",
  "roar-of-time": "Causa dano massivo, mas exige descanso no turno seguinte.",
  "spacial-rend": "Possui alta taxa de acerto crítico.",
  "judgment": "O tipo do golpe muda conforme a Plate segurada por Arceus.",
  "tera-blast": "Usa o maior atributo ofensivo (Atk ou Atq. Esp.) quando Terastalizado.",
};

const STAT_PT: Record<string, string> = {
  attack: "Ataque",
  defense: "Defesa",
  "special attack": "Atq. Esp.",
  "special-attack": "Atq. Esp.",
  "special defense": "Def. Esp.",
  "special-defense": "Def. Esp.",
  speed: "Velocidade",
  accuracy: "Precisão",
  evasion: "Evasão",
};

const STAGE_NUM: Record<string, number> = {
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  "1": 1,
  "2": 2,
  "3": 3,
  "4": 4,
};

const AILMENT_PT: Record<string, string> = {
  burn: "queimar o alvo",
  paralysis: "paralisar o alvo",
  paralyze: "paralisar o alvo",
  poison: "envenenar o alvo",
  "badly poison": "envenenar gravemente o alvo",
  "badly-poison": "envenenar gravemente o alvo",
  freeze: "congelar o alvo",
  sleep: "colocar o alvo para dormir",
  confusion: "confundir o alvo",
  confuse: "confundir o alvo",
  trap: "prender o alvo por 4 a 5 turnos",
  "leech-seed": "drenar HP do alvo a cada turno",
  infatuation: "apaixonar o alvo",
};

/**
 * Translates common standardized PokéAPI English `short_effect` templates into Brazilian Portuguese.
 * Returns null if the sentence does not match a known safe pattern.
 */
export function translateMoveShortEffectToPt(shortEffect?: string): string | null {
  if (!shortEffect) return null;
  const s = shortEffect.trim();
  const lower = s.toLowerCase();

  if (
    lower === "inflicts regular damage with no additional effect." ||
    lower === "inflicts regular damage."
  ) {
    return "Causa dano normal sem efeito adicional.";
  }
  if (lower === "has an increased chance for a critical hit.") {
    return "Possui alta taxa de acerto crítico.";
  }
  if (lower === "never misses.") {
    return "Nunca erra o alvo.";
  }
  if (lower === "hits 2-5 times in one turn." || lower === "hits 2–5 times in one turn.") {
    return "Acerta de 2 a 5 vezes no mesmo turno.";
  }
  if (lower === "hits twice in one turn.") {
    return "Acerta 2 vezes no mesmo turno.";
  }
  if (lower === "hits three times in one turn.") {
    return "Acerta 3 vezes no mesmo turno.";
  }
  if (lower === "drains half the damage inflicted to heal the user.") {
    return "Recupera 50% do dano causado ao alvo.";
  }
  if (lower === "puts the target to sleep.") {
    return "Coloca o alvo para dormir.";
  }
  if (lower === "burns the target.") {
    return "Queima o alvo.";
  }
  if (lower === "paralyzes the target.") {
    return "Paralisa o alvo.";
  }
  if (lower === "poisons the target.") {
    return "Envenena o alvo.";
  }
  if (lower === "badly poisons the target.") {
    return "Envenena gravemente o alvo (dano crescente por turno).";
  }
  if (lower === "confuses the target.") {
    return "Confunde o alvo.";
  }
  if (lower === "heals the user by half its max hp.") {
    return "Recupera metade do HP máximo do usuário.";
  }
  if (lower === "requires a turn to charge before attacking.") {
    return "Carrega por 1 turno antes de atacar.";
  }
  if (lower === "user foregoes its next turn to recharge.") {
    return "O usuário precisa descansar no turno seguinte para recarregar.";
  }
  if (lower === "inflicts damage equal to the user's level.") {
    return "Causa dano fixo igual ao nível do usuário.";
  }
  if (lower === "causes a one-hit ko.") {
    return "Nocauteia o alvo em um único golpe se acertar.";
  }
  if (lower === "prevents any moves from hitting the user this turn.") {
    return "Protege o usuário contra golpes neste turno.";
  }
  if (lower === "user switches out immediately after causing damage.") {
    return "Causa dano e troca o usuário por outro Pokémon da equipe.";
  }

  // Recoil pattern: "User receives 1/3 the damage it inflicts in recoil."
  const recoilMatch = lower.match(
    /^user receives (\d+\/\d+|\d+%) (?:of )?the damage it inflicts in recoil\.?$/
  );
  if (recoilMatch) {
    return `O usuário sofre ${recoilMatch[1]} do dano causado como recuo.`;
  }

  // Chance to flinch
  const flinchMatch = lower.match(
    /^has a (\d+)% chance to make the target flinch\.?$/
  );
  if (flinchMatch) {
    return `Tem ${flinchMatch[1]}% de chance de fazer o alvo recuar (flinch).`;
  }

  // Chance to inflict status: "Has a 30% chance to burn/paralyze/poison/badly poison/freeze/confuse the target."
  const statusChanceMatch = lower.match(
    /^has a (\d+)% chance to (burn|paralyze|poison|badly poison|freeze|confuse) the target\.?$/
  );
  if (statusChanceMatch) {
    const verb = AILMENT_PT[statusChanceMatch[2]] ?? statusChanceMatch[2];
    return `Tem ${statusChanceMatch[1]}% de chance de ${verb}.`;
  }

  // Chance to put target to sleep
  const sleepChanceMatch = lower.match(
    /^has a (\d+)% chance to put the target to sleep\.?$/
  );
  if (sleepChanceMatch) {
    return `Tem ${sleepChanceMatch[1]}% de chance de colocar o alvo para dormir.`;
  }

  // Stat change with optional chance:
  // "Has a 20% chance to lower the target's Special Defense by one stage."
  // "Raises the user's Attack by two stages."
  const statMatch = lower.match(
    /^(?:has a (\d+)% chance to )?(raises?|lowers?) the (user's|target's) (attack|defense|special attack|special defense|speed|accuracy|evasion) by (one|two|three|four|\d+) stages?\.?$/
  );
  if (statMatch) {
    const chance = statMatch[1];
    const isRaise = statMatch[2].startsWith("raise");
    const subject = statMatch[3] === "user's" ? "do usuário" : "do alvo";
    const statLabel = STAT_PT[statMatch[4]] ?? statMatch[4];
    const stages = STAGE_NUM[statMatch[5]] ?? Number(statMatch[5]) ?? 1;
    const stageWord = stages === 1 ? "1 estágio" : `${stages} estágios`;
    if (chance) {
      return `Tem ${chance}% de chance de ${isRaise ? "aumentar" : "reduzir"} ${statLabel} ${subject} em ${stageWord}.`;
    }
    return `${isRaise ? "Aumenta" : "Reduz"} ${statLabel} ${subject} em ${stageWord}.`;
  }

  return null;
}

const STAT_BY_LANG: Record<Language, Record<string, string>> = {
  pt: {
    attack: "Ataque",
    defense: "Defesa",
    "special-attack": "Atq. Esp.",
    "special-defense": "Def. Esp.",
    speed: "Velocidade",
    accuracy: "Precisão",
    evasion: "Evasão",
  },
  en: {
    attack: "Attack",
    defense: "Defense",
    "special-attack": "Sp. Atk",
    "special-defense": "Sp. Def",
    speed: "Speed",
    accuracy: "Accuracy",
    evasion: "Evasion",
  },
  es: {
    attack: "Ataque",
    defense: "Defensa",
    "special-attack": "At. Esp.",
    "special-defense": "Def. Esp.",
    speed: "Velocidad",
    accuracy: "Precisión",
    evasion: "Evasión",
  },
  ja: {
    attack: "攻撃",
    defense: "防御",
    "special-attack": "特攻",
    "special-defense": "特防",
    speed: "素早さ",
    accuracy: "命中率",
    evasion: "回避率",
  },
};

/**
 * Synthesizes a clean localized move description from PokéAPI's structured `meta` & `stat_changes`
 * whenever a native translation is absent (especially Portuguese).
 */
export function synthesizeMoveDescription(
  params: {
    lang: Language;
    power: number | null;
    category: MoveCategory;
    priority: number;
    effectChance: number | null;
    meta?: RawPokeApiMoveMeta | null;
    statChanges?: RawPokeApiStatChange[];
    targetName?: string;
  }
): string {
  const { lang, power, category, priority, effectChance, meta, statChanges, targetName } = params;
  const parts: string[] = [];

  if (priority > 0) {
    parts.push(
      lang === "pt"
        ? `Prioridade +${priority} (age antes na rodada).`
        : lang === "es"
        ? `Prioridad +${priority} (ataca antes).`
        : lang === "ja"
        ? `優先度+${priority}で先制攻撃。`
        : `Priority +${priority} (strikes first).`
    );
  } else if (priority < 0) {
    parts.push(
      lang === "pt"
        ? `Prioridade ${priority} (age depois na rodada).`
        : lang === "es"
        ? `Prioridad ${priority} (actúa después).`
        : lang === "ja"
        ? `優先度${priority}で後攻になる。`
        : `Priority ${priority} (moves last).`
    );
  }

  if (meta?.min_hits && meta?.max_hits) {
    const range =
      meta.min_hits === meta.max_hits
        ? `${meta.min_hits}`
        : `${meta.min_hits}–${meta.max_hits}`;
    parts.push(
      lang === "pt"
        ? `Acerta ${range} vezes no mesmo turno.`
        : lang === "es"
        ? `Golpea ${range} veces en el mismo turno.`
        : lang === "ja"
        ? `1ターンに${range}回連続攻撃。`
        : `Hits ${range} times in one turn.`
    );
  }

  if (meta?.crit_rate && meta.crit_rate > 0) {
    parts.push(
      lang === "pt"
        ? "Possui alta taxa de acerto crítico."
        : lang === "es"
        ? "Alta probabilidad de golpe crítico."
        : lang === "ja"
        ? "急所に当たりやすい。"
        : "High critical-hit ratio."
    );
  }

  if (meta?.drain && meta.drain > 0) {
    parts.push(
      lang === "pt"
        ? `Recupera ${meta.drain}% do dano causado.`
        : lang === "es"
        ? `Recupera el ${meta.drain}% del daño infligido.`
        : lang === "ja"
        ? `与えたダメージの${meta.drain}%を回復。`
        : `Heals ${meta.drain}% of damage dealt.`
    );
  } else if (meta?.drain && meta.drain < 0) {
    const rec = Math.abs(meta.drain);
    parts.push(
      lang === "pt"
        ? `Causa ${rec}% do dano como recuo no usuário.`
        : lang === "es"
        ? `Inflige ${rec}% del daño como retroceso.`
        : lang === "ja"
        ? `与えたダメージの${rec}%の反動を受ける。`
        : `User takes ${rec}% recoil damage.`
    );
  }

  if (meta?.healing && meta.healing > 0) {
    parts.push(
      lang === "pt"
        ? `Recupera ${meta.healing}% do HP máximo do usuário.`
        : lang === "es"
        ? `Recupera el ${meta.healing}% de los PS máximos.`
        : lang === "ja"
        ? `最大HPの${meta.healing}%を回復。`
        : `Restores ${meta.healing}% of max HP.`
    );
  }

  const ailment = meta?.ailment?.name;
  if (ailment && ailment !== "none" && ailment !== "unknown") {
    const ch = meta?.ailment_chance || effectChance || 0;
    if (lang === "pt") {
      const desc = AILMENT_PT[ailment] ?? `causar ${ailment}`;
      parts.push(
        ch > 0 && ch < 100
          ? `Tem ${ch}% de chance de ${desc}.`
          : `Pode ${desc}.`
      );
    } else if (lang === "es") {
      parts.push(
        ch > 0 && ch < 100
          ? `${ch}% de probabilidad de causar ${ailment}.`
          : `Causa efecto de estado (${ailment}).`
      );
    } else if (lang === "ja") {
      parts.push(ch > 0 && ch < 100 ? `${ch}%の確率で状態異常(${ailment})。` : `状態異常(${ailment})を付与。`);
    } else {
      parts.push(
        ch > 0 && ch < 100
          ? `${ch}% chance to inflict ${ailment}.`
          : `Inflicts ${ailment}.`
      );
    }
  }

  if (meta?.flinch_chance && meta.flinch_chance > 0) {
    parts.push(
      lang === "pt"
        ? `Tem ${meta.flinch_chance}% de chance de fazer o alvo recuar (flinch).`
        : lang === "es"
        ? `${meta.flinch_chance}% de probabilidad de hacer retroceder al rival.`
        : lang === "ja"
        ? `${meta.flinch_chance}%の確率で相手をひるませる。`
        : `${meta.flinch_chance}% chance to make the target flinch.`
    );
  }

  if (statChanges && statChanges.length > 0) {
    const isSelf = targetName === "user" || category === "status" && statChanges.every((sc) => sc.change > 0);
    const ch = meta?.stat_chance || effectChance || 0;
    const labels = STAT_BY_LANG[lang];
    const items = statChanges.map((sc) => {
      const nm = labels[sc.stat.name] ?? sc.stat.name;
      return `${sc.change > 0 ? `+${sc.change}` : sc.change} ${nm}`;
    });
    const joined = items.join(", ");
    if (lang === "pt") {
      const who = isSelf ? "no usuário" : "no alvo";
      parts.push(
        ch > 0 && ch < 100
          ? `Tem ${ch}% de chance de aplicar ${joined} ${who}.`
          : `Aplica ${joined} ${who}.`
      );
    } else if (lang === "es") {
      const who = isSelf ? "al usuario" : "al objetivo";
      parts.push(
        ch > 0 && ch < 100
          ? `${ch}% de probabilidad de aplicar ${joined} ${who}.`
          : `Aplica ${joined} ${who}.`
      );
    } else if (lang === "ja") {
      const who = isSelf ? "自分" : "相手";
      parts.push(ch > 0 && ch < 100 ? `${ch}%の確率で${who}に${joined}。` : `${who}に${joined}。`);
    } else {
      const who = isSelf ? "user" : "target";
      parts.push(
        ch > 0 && ch < 100
          ? `${ch}% chance to modify ${who}'s stats (${joined}).`
          : `Modifies ${who}'s stats (${joined}).`
      );
    }
  }

  if (parts.length > 0) {
    return parts.join(" ");
  }

  if (category === "status") {
    return lang === "pt"
      ? "Golpe de status com efeito tático em campo."
      : lang === "es"
      ? "Movimiento de estado con efecto táctico en combate."
      : lang === "ja"
      ? "バトルで戦術的効果をもたらす変化技。"
      : "Status move with a tactical battle effect.";
  }

  return power && power > 0
    ? lang === "pt"
      ? "Causa dano direto sem efeito adicional."
      : lang === "es"
      ? "Inflige daño directo sin efecto adicional."
      : lang === "ja"
      ? "追加効果のない通常ダメージ技。"
      : "Inflicts regular damage with no additional effect."
    : lang === "pt"
    ? "Golpe ofensivo com cálculo especial de dano."
    : lang === "es"
    ? "Ataque con cálculo especial de daño."
    : lang === "ja"
    ? "特殊なダメージ計算を行う攻撃技。"
    : "Attacking move with special damage calculation.";
}

export function resolveMoveDescriptionPt(
  slug: string,
  enShortEffect: string | undefined,
  params: {
    power: number | null;
    category: MoveCategory;
    priority: number;
    effectChance: number | null;
    meta?: RawPokeApiMoveMeta | null;
    statChanges?: RawPokeApiStatChange[];
    targetName?: string;
  }
): string {
  const cleanKey = slug.toLowerCase().trim();
  if (MOVE_DESC_PT[cleanKey]) return MOVE_DESC_PT[cleanKey];

  const translated = translateMoveShortEffectToPt(enShortEffect);
  if (translated) return translated;

  return synthesizeMoveDescription({
    lang: "pt",
    ...params,
  });
}
