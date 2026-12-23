import type { PokemonTypeKey } from "../types/pokemon";

interface TypeIconProps {
  type: PokemonTypeKey;
  className?: string;
  colored?: boolean;
}

/** Authentic Pokémon TCG Energy badge colors matching the reference sheet */
const TCG_TYPE_BG: Record<PokemonTypeKey, string> = {
  grass: "#22A84B",
  fire: "#EF3329",
  water: "#0B8DF0",
  electric: "#FDE61A",
  normal: "#EDEBE0",
  fighting: "#D8531E",
  dark: "#1B4A61",
  steel: "#A5AEB5",
  dragon: "#CCB10E",
  fairy: "#FE63FB",
  bug: "#8CD62E",
  flying: "#C5B6FF",
  ghost: "#6E3AE0",
  psychic: "#8B3A9C",
  ground: "#EFC86E",
  rock: "#B8740A",
  poison: "#D83FF2",
  ice: "#95E5FB",
};

/**
 * Circular Pokémon TCG Energy-style type icons matching the user's reference set.
 * Designed on a 100×100 viewBox for crisp rendering at both 12px and 32px+.
 */
export function TypeIcon({
  type,
  className = "w-4 h-4",
  colored = true,
}: TypeIconProps) {
  const bg = TCG_TYPE_BG[type];
  const fg = colored ? "#09090B" : "currentColor";

  const renderSymbol = () => {
    switch (type) {
      /* Grass: rounded veined leaf */
      case "grass":
        return (
          <path
            d="M27 72c0-25 18-45 43-50 4 19 4 44-12 56-9 7-19 8-28 5l-6 9-6-4 5-10a24 24 0 0 1 4-6Zm14-1 14-11-3-11-6 4 1 6-8 6-4-11-6 4 4 14-9 7c5 3 11 2 17-8Zm7-17 13-10-4-10-6 4 2 5-7 5-3-9-5 4 3 11 7 0Z"
            fill={fg}
            fillRule="evenodd"
            clipRule="evenodd"
          />
        );

      /* Fire: bold leaping flame with inner cutout */
      case "fire":
        return (
          <path
            d="M52 14c1 12-7 19-11 27-2 4-3 7-2 10-4-2-7-6-8-12-9 9-13 20-11 31 3 14 15 22 30 22s28-9 30-24c2-11-2-22-10-30-1 6-4 10-8 12 2-12-2-26-10-36Zm-1 36c6 5 11 12 10 20-1 7-6 12-12 12-7 0-12-5-12-11 0-6 4-11 9-15 0 4 2 6 5 7 0-4 1-9 0-13Z"
            fill={fg}
            fillRule="evenodd"
            clipRule="evenodd"
          />
        );

      /* Water: plump tilted teardrop with highlight cutout */
      case "water":
        return (
          <path
            d="M66 19C46 28 24 44 21 63c-2 15 11 25 27 25 20 0 32-13 32-31 0-15-6-29-14-38ZM34 73c4-5 11-7 18-4 4 2 6 6 4 9-3 3-11 4-17 1-5-2-7-4-5-6Z"
            fill={fg}
            fillRule="evenodd"
            clipRule="evenodd"
          />
        );

      /* Electric: classic bold lightning bolt */
      case "electric":
        return (
          <path
            d="M60 12 25 56h23L39 89l37-47H53l7-30Z"
            fill={fg}
          />
        );

      /* Normal / Colorless: 6-pointed curved star */
      case "normal":
        return (
          <path
            d="M50 13c3 14 7 19 20 14-8 11-7 17 7 23-14 6-15 12-7 23-13-5-17 0-20 14-3-14-7-19-20-14 8-11 7-17-7-23 14-6 15-12 7-23 13 5 17 0 20-14Z"
            fill={fg}
          />
        );

      /* Fighting: front-facing clenched fist */
      case "fighting":
        return (
          <path
            d="M21 29a7 7 0 0 1 13 0v22a2 2 0 0 1-2 2H23a2 2 0 0 1-2-2V29Zm16-5a7 7 0 0 1 13 0v27a2 2 0 0 1-2 2H39a2 2 0 0 1-2-2V24Zm16 0a7 7 0 0 1 13 0v27a2 2 0 0 1-2 2H55a2 2 0 0 1-2-2V24Zm16 6a7 7 0 0 1 13 0v22a2 2 0 0 1-2 2h-9a2 2 0 0 1-2-2V30ZM21 57h27l-5 10h8a6 6 0 0 0 5-3l4-7h22v7c0 9-5 16-14 19v5H35v-6c-9-4-14-12-14-21v-4Z"
            fill={fg}
          />
        );

      /* Dark: thick upright crescent moon */
      case "dark":
        return (
          <path
            d="M26 30a32 32 0 1 0 48 0c-3 18-12 27-24 27S29 48 26 30Z"
            fill={fg}
          />
        );

      /* Steel / Metal: inverted center triangle + 3 open hex brackets */
      case "steel":
        return (
          <>
            <polygon points="36,41 64,41 50,65" fill={fg} />
            <path
              d="M22 39 33 21h12v9H37l-6 10 3 6-8 5-4-12Zm56 0L67 21H55v9h8l6 10-3 6 8 5 4-12ZM34 73h32l6 9-14 4H42l-14-4 6-9Z"
              fill={fg}
            />
          </>
        );

      /* Dragon: bold curved dragon crest emblem */
      case "dragon":
        return (
          <path
            d="M49 16C28 24 19 42 22 61c3 17 17 26 34 26 11 0 21-4 28-11L66 56l-5-26-12 18 0-32Zm6 42 15 16c-5 3-11 4-18 3-7-1-12-4-15-9 6 0 13-3 18-10Z"
            fill={fg}
            fillRule="evenodd"
            clipRule="evenodd"
          />
        );

      /* Fairy: twin crescent petals flanking a 4-point diamond star */
      case "fairy":
        return (
          <>
            <path
              d="M50 16c3 10 6 13 16 16-10 3-13 6-16 16-3-10-6-13-16-16 10-3 13-6 16-16Z"
              fill={fg}
            />
            <path
              d="M48 84c-21-5-33-20-31-39 10 8 24 18 31 39Zm4 0c21-5 33-20 31-39-10 8-24 18-31 39Z"
              fill={fg}
            />
          </>
        );

      /* Bug: symmetrical beetle wing covers + top head arc */
      case "bug":
        return (
          <>
            <path d="M27 28c12-12 34-12 46 0-12 10-34 10-46 0Z" fill={fg} />
            <path d="M22 36c-10 18-2 42 19 48 6-19 2-38-19-48Z" fill={fg} />
            <path d="M78 36c10 18 2 42-19 48-6-19-2-38 19-48Z" fill={fg} />
          </>
        );

      /* Flying: crisp curved feathered wing (matches reference row 5 col 2) */
      case "flying":
        return (
          <path
            d="M84 22c-13 4-25 1-39 3-17 2-29 15-29 31 0 13 9 23 23 23 11 0 21-4 28-11l-16-1 19-7c3-3 5-6 6-9l-18-1 21-8c3-4 4-8 5-12l-18 0 18-8Z"
            fill={fg}
          />
        );

      /* Ghost: floating spirit blob with wispy tail & slanted eyes */
      case "ghost":
        return (
          <path
            d="M50 18c-19 0-32 13-32 30 0 14 10 24 23 26 3 4 4 9 0 12 7 3 16 1 20-6 12-5 21-17 21-32 0-17-13-30-32-30ZM36 44c5 0 9 3 11 8-6 1-11-2-11-8Zm28 0c0 6-5 9-11 8 2-5 6-8 11-8Z"
            fill={fg}
            fillRule="evenodd"
            clipRule="evenodd"
          />
        );

      /* Psychic: official Pokémon TCG purple eye symbol */
      case "psychic":
        return (
          <path
            d="M50 24C29 24 14 39 11 50c3 11 18 26 39 26s36-15 39-26c-3-11-18-26-39-26Zm0 10c14 0 25 9 29 16-4 7-15 16-29 16s-25-9-29-16c4-7 15-16 29-16Zm0 5a11 11 0 1 0 0 22 11 11 0 0 0 0-22Zm4 4a5 5 0 1 1 0 10 5 5 0 0 1 0-10Z"
            fill={fg}
            fillRule="evenodd"
            clipRule="evenodd"
          />
        );

      /* Ground: flat-topped canyon mesa sliced by a winding crack */
      case "ground":
        return (
          <>
            <path d="M13 74 26 34h12L30 62l-6 12H13Z" fill={fg} />
            <path d="M35 74l9-24-4-16h34l13 40H35Z" fill={fg} />
          </>
        );

      /* Rock: 3 clustered angular boulders */
      case "rock":
        return (
          <>
            <polygon points="15,52 38,24 61,32 54,60 22,68" fill={fg} />
            <polygon points="64,34 83,46 74,66 57,63" fill={fg} />
            <polygon points="34,72 56,66 67,77 45,86" fill={fg} />
          </>
        );

      /* Poison: skull/poison dome with oval cutout & dripping bumps */
      case "poison":
        return (
          <path
            d="M50 16c-20 0-33 13-33 30 0 11 6 20 14 25 1 5 4 8 8 8 3 0 5-2 6-4 1 3 3 5 5 5s4-2 5-5c1 2 3 4 6 4 4 0 7-3 8-8 8-5 14-14 14-25 0-17-13-30-33-30Zm0 18c13 0 21 6 21 13 0 8-8 14-21 14s-21-6-21-14c0-7 8-13 21-13Z"
            fill={fg}
            fillRule="evenodd"
            clipRule="evenodd"
          />
        );

      /* Ice: bold 6-diamond geometric snowflake */
      case "ice":
        return (
          <g fill={fg}>
            {[0, 60, 120, 180, 240, 300].map((deg) => (
              <polygon
                key={deg}
                points="50,45 41,29 50,12 59,29"
                transform={`rotate(${deg} 50 50)`}
              />
            ))}
          </g>
        );
    }
  };

  return (
    <svg
      viewBox="0 0 100 100"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      {colored && (
        <circle
          cx="50"
          cy="50"
          r="48"
          fill={bg}
          stroke={type === "dark" ? "rgba(255,255,255,0.28)" : "rgba(0,0,0,0.18)"}
          strokeWidth={type === "dark" ? "3" : "2"}
        />
      )}
      {renderSymbol()}
    </svg>
  );
}
