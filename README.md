# Pokemon Champan

Fan-made Angular app inspired by Pokemon Champions.
It includes a competitive pokedex table, a type chart, battle order tools, and a higher/lower mini game.

## Main Features

- Sortable Pokedex table with rank ties.
- Columns: rank, dex number, art, name, type 1, type 2, HP, Attack Physical, Attack Special, Defense Physical, Defense Special, Speed.
- Type chart page with effectiveness matrix and legend.
- Battle order page to pick up to 12 Pokemon and sort by selected stat.
- Higher or lower page with score/highscore persistence in localStorage.
- ES/EN language switch.
- Styled UI with custom assets and Pokemon-themed branding.

## Routes

- `/pokemonchampan/pokedex`
- `/pokemonchampan/typechart`
- `/pokemonchampan/battleorder`
- `/pokemonchampan/higherorlower`

## Tech Stack

- Angular 21 (standalone components)
- TypeScript 5.9
- SCSS
- RxJS

## Project Structure

```text
src/app/
  core/i18n/                  Language service and translations
  layout/components/          Header and legal footer
  pokemon/
    components/               Reusable UI pieces (table, type badge)
    constants/                Table columns, type chart data
    data/                     Generated mock data (pokemon.mock.ts)
    enums/                    PokemonType enum
    models/                   Domain models and sort state
    pages/                    Pokedex, Type Chart, Battle Order, Higher/Lower
    services/                 Data access service
    utils/                    Sorting/display helpers
tools/
  generate-pokemon-mock.mjs   Data generator from Serebii pages
public/assets/                Images, icons, branding assets
```

## Requirements

- Node.js 20+ (recommended)
- npm 10+ (or matching lockfile version)

## Local Setup

1. Install dependencies:

```bash
npm install
```

2. Run development server:

```bash
npm start
```

3. Open:

```text
http://localhost:4200/pokemonchampan/pokedex
```

## Available Scripts

- `npm start` -> Run dev server
- `npm run build` -> Production build
- `npm run watch` -> Build in watch mode (development config)
- `npm run test` -> Run tests
- `npm run sync:pokemon-list` -> Regenerate `pokemon.mock.ts` from Serebii

## Data Source and Sync

Pokemon data is stored in:

- `src/app/pokemon/data/pokemon.mock.ts`

You can regenerate it with:

```bash
npm run sync:pokemon-list
```

The sync script currently:

- Reads available forms from `https://www.serebii.net/pokemonchampions/pokemon.shtml`
- Fetches each form details page
- Extracts base stats per listed form in order

Note: a few detail pages contain more stat blocks than forms listed in Champions. In those cases, the script logs a warning and uses the first matching blocks.

## Non-Official Disclaimer

This is a fan-made, non-official, non-commercial project.
Pokemon, Pokemon Champions, and related trademarks belong to Nintendo, Game Freak, Creatures, and The Pokemon Company.
This project is not affiliated with, endorsed by, or sponsored by those companies.
