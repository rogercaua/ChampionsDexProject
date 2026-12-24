<div align="center">

<img src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/poke-ball.png" alt="Poké Ball" width="54" />

# ✨ Pokédex — Prism Edition & Battle Arena

**Uma Pokédex interativa em tema escuro, ChampionsDex pokedex para o pokémon champions, Calculadora de Dano Competitiva e Arena de Batalha 1v1 contra IA.**

<p>
  <img src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/25.png" alt="Pikachu" width="72" />
  <img src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/6.png" alt="Charizard" width="72" />
  <img src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10034.png" alt="Mega Charizard X" width="72" />
  <img src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/94.png" alt="Gengar" width="72" />
  <img src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/448.png" alt="Lucario" width="72" />
</p>

<p>
  <img src="https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=050505" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-Strict-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Vite-8-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite 8" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS 4" />
  <img src="https://img.shields.io/badge/Pok%C3%A9API-v2-EF5350?style=for-the-badge" alt="PokéAPI v2" />
  <img src="https://img.shields.io/badge/Idiomas-PT_%7C_EN_%7C_ES_%7C_JA-9333EA?style=for-the-badge" alt="Idiomas" />
</p>

</div>

---

## ⚡ Sobre o Projeto

A **Pokédex — Prism Edition** reúne em uma única aplicação web tudo o que um treinador precisa para explorar, analisar e batalhar:

- **Visual OLED de alto contraste (`#050505`)** com efeito arco-íris animado nos ícones ao passar o mouse e tipografia técnica com números tabulares.
- **Ícones de tipo no estilo Pokémon TCG** em todos os 18 tipos oficiais, aplicados de forma consistente em filtros, fichas, tooltips, calculadora e batalha.
- **Suporte multilíngue completo** em Português (`PT`), Inglês (`EN`), Espanhol (`ES`) e Japonês (`JA`).

---

## 🎯 Funcionalidades Principais

### 📕 Pokédex Nacional & 🏆 ChampionsDex (v1.3.0)
- **Catálogo completo com 1.025 Pokémon** (de Kanto a Paldea), com filtro por região/geração, busca instantânea por nome ou número, favoritos, modo **Shiny** e botão para ouvir o **grito oficial** de cada espécie.
- **Modo ChampionsDex (Regulation M-D — Patch 1.3.0)**: filtra Pokémon disponíveis em *Pokémon Champions*, notas de atualização, destaques de alterações de golpes/habilidades e filtro exclusivo para Pokémon com Mega Evolução.
- **Ficha detalhada interativa**: estatísticas base, tabela completa de fraquezas/resistências/imunidades, habilidades com tooltip explicativo em português e botão rápido para testar o Pokémon direto na Calculadora de Dano.
- **Linha Evolutiva com Setas e Mega Evoluções**:
  - Exibe setas direcionais entre cada estágio (incluindo evoluções ramificadas) indicando nível, amizade, troca, golpe ou item necessário com o **ícone oficial do item**.
  - Inclui **Mega Evoluções** (clássicas e novas formas do *Champions* / *Z-A*) na própria árvore evolutiva e em botão de acesso rápido, com **animação de explosão prismática, emblema giratório e efeito sonoro** ao Mega Evoluir.

### 🧮 Calculadora de Dano Competitiva
- **Seleção visual de Pokémon**: clique no ícone do Atacante ou Defensor para abrir o seletor com busca instantânea, filtro dos 18 tipos e cards com borda branca luminosa.
- **Configuração completa**: nível (50 / 100 / custom), Nature, IVs, EVs, estágios de atributos (`-6` a `+6`), status (Queimado/Envenenado), clima, habilidades e **itens competitivos com ícones oficiais** ao lado do nome.
- **Golpes inteligentes**: ao passar o mouse sobre um golpe, exibe poder, precisão, categoria e efeitos extras (multi-hit, prioridade, crítico alto, recuo, drenagem, sinergias como *Iron Fist*, *Strong Jaw*, *Sharpness*, *Mega Launcher* e overrides do *Champions*) — todos considerados no cálculo final de dano e chance de KO.

### ⚔️ Arena Random Battle 1v1 vs IA
- **10 times pré-definidos inspirados no Top 200 da Smogon OU** (30 sets competitivos completos com EVs, Natures, itens e golpes).
- **Duas inteligências artificiais selecionáveis**:
  - **Run & Bun Tactical**: prioriza nocautes garantidos, golpes de prioridade, controle de velocidade, trocas defensivas e punição de setup.
  - **Expectimax Strategic**: avalia a árvore de possibilidades considerando risco, dano esperado e preservação da equipe.
- **Névoa de Guerra (Fog-of-War)**: os itens dos Pokémon adversários ficam ocultos durante a partida; passar o mouse nos aliados do banco mostra tipo, Nature, atributos, item e os 4 golpes.
- **15 Cenários Clássicos 2D de Batalha Pokémon**: Rota Clássica, Floresta, Campo Aberto, Deserto, Cidade, Praia, Caverna Vulcânica, Caverna de Gelo, Montanha, Planície Elétrica, Rio/Lagoa, Caverna Rochosa, Fundo do Mar, Estádio Showdown e Espaço (com opção aleatória ou seleção manual).
- **Animações e Áudio de Batalha**:
  - Sprites animados (frente e costas) e **animações autênticas de golpes do Pokémon Showdown** para todos os golpes disponíveis.
  - Sequenciamento fiel aos jogos: primeiro exibe o uso e a animação completa do golpe do 1º atacante para só então aplicar o dano, efeitos e narração — e em seguida repete para o 2º atacante.
  - Animação de **arremesso e abertura da Pokébola** no início e nas entradas, além do **raio vermelho puxando o Pokémon de volta** nas trocas quando ainda está vivo.
  - Trilha sonora padrão **Fast Fight** (CC0 — domínio público) + 3 temas extras sintetizados em tempo real (*Rival*, *Rota*, *Campeão*) e efeitos sonoros em Web Audio API para golpes, impactos, nocautes, Pokébolas, Mega Evolução, vitória e derrota.

---

## 🛠️ Tecnologias Utilizadas

| Camada | Ferramentas |
| :--- | :--- |
| **Frontend** | React 19, TypeScript, Tailwind CSS v4, Lucide Icons |
| **Build & Dev** | Vite 8, TypeScript Compiler (`tsc --noEmit`) |
| **Dados & Assets** | PokéAPI v2, Pokémon Showdown Animated Sprites / FX / 2D Arenas |
| **Áudio** | HTML5 Audio (`Fast Fight` CC0) + Web Audio API (músicas & SFX procedurais) |

---

## 📁 Estrutura do Projeto

```text
├── public/
│   └── assets/
│       ├── arenas/          # 15 cenários clássicos 2D de batalha Pokémon
│       └── audio/           # Trilha padrão Fast Fight (CC0)
└── src/
    ├── components/
    │   ├── AbilityTooltipItem.tsx    # Tooltip descritivo de habilidades
    │   ├── BattleMoveVfx.tsx         # Motor de animações de golpes (Showdown FX)
    │   ├── ChampionsPatchNotes.tsx   # Notas de atualização do Champions (v1.3.0)
    │   ├── DamageCalculator.tsx      # Calculadora de dano competitiva
    │   ├── EvolutionChain.tsx        # Linha evolutiva com setas, ícones de itens e Megas
    │   ├── ItemSelector.tsx          # Seletor de itens com ícones oficiais
    │   ├── LanguageSelector.tsx      # Seletor de idioma (PT / EN / ES / JA)
    │   ├── MegaEmblemIcon.tsx        # Emblema prismático de Mega Evolução
    │   ├── MoveHoverTooltip.tsx      # Tooltip de golpes (dano, precisão e efeitos)
    │   ├── PokeballFallback.tsx      # Fallback vetorial de Pokébola
    │   ├── PokeballTransitionVfx.tsx # Animação de arremesso e raio de recolhimento
    │   ├── PokemonCard.tsx           # Card prismático da grade principal
    │   ├── PokemonDetailModal.tsx    # Modal completo + animação de Mega Evolução
    │   ├── PokemonPickerModal.tsx    # Janela de troca rápida de Pokémon
    │   ├── RandomBattleArena.tsx     # Arena 1v1 completa contra IA
    │   └── TypeIcon.tsx              # 18 ícones circulares estilo Pokémon TCG
    ├── data/
    │   ├── abilityTranslationsPt.ts  # Traduções de habilidades em português
    │   ├── championsDexData.ts       # Catálogo ChampionsDex (Patch 1.3.0)
    │   ├── championsOverrides.ts     # Regras e ajustes específicos do Champions
    │   ├── damageData.ts             # Natures, itens e metadados de combate
    │   ├── megaEvolutions.ts         # Registro de Mega Evoluções e Mega Pedras
    │   ├── moveEffects.ts            # Efeitos extras de golpes aplicados no cálculo
    │   ├── pokemonConstants.ts       # Tabela de tipos, regiões e constantes
    │   ├── showdownMoveFx.ts         # Receitas de animação Showdown FX por golpe
    │   └── smogonTeams.ts            # 10 presets competitivos (30 sets Smogon OU)
    ├── i18n/
    │   └── translations.ts           # Traduções PT, EN, ES e JA
    ├── services/
    │   └── pokeapi.ts                # Cliente PokéAPI com cache, evoluções e Megas
    ├── types/
    │   └── pokemon.ts                # Tipagens TypeScript da aplicação
    ├── utils/
    │   ├── battleAi.ts               # IAs Run & Bun Tactical e Expectimax
    │   ├── battleAudio.ts            # Engine de música e efeitos sonoros
    │   ├── battleEngine.ts           # Motor de turnos e linha do tempo de batalha
    │   ├── damageCalc.ts             # Fórmula oficial de cálculo de dano
    │   └── sound.ts                  # Efeitos sonoros de navegação da interface
    ├── App.tsx                       # Shell principal, navegação e filtros
    └── index.css                     # Estilos Tailwind v4, brilho prismático e animações
```

---

## 🚀 Como Executar Localmente

### Pré-requisitos
- **Node.js 20+** (ou **Bun**)

### Instalação e Execução

```bash
# 1. Instale as dependências
npm install

# 2. Inicie o servidor de desenvolvimento (porta 3000)
npm run dev
```

### Outros Comandos Úteis

```bash
# Verificação de tipos TypeScript
npm run lint

# Build de produção
npm run build

# Pré-visualização do build
npm run preview
```

---

## 📜 Créditos e Aviso Legal

- **Dados, artes oficiais, sprites de itens e gritos**: [PokéAPI](https://pokeapi.co/)
- **Sprites animados, efeitos visuais de golpes e cenários 2D de batalha**: [Pokémon Showdown](https://pokemonshowdown.com/)
- **Música padrão de batalha (*Fast Fight*)**: [OpenGameArt.org — Fast Fight / Battle Music](https://opengameart.org/content/fast-fight-battle-music) (Licença **CC0 — Domínio Público**)
- *Pokémon e todos os nomes, personagens e artes relacionadas são marcas registradas da Nintendo, Creatures Inc. e GAME FREAK inc. Este é um projeto independente feito de fã para fã, sem fins comerciais.*
