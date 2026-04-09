# Pokemon Champions Table (Angular)

Aplicacion Angular standalone lista para ejecutar con `npm`, con una pantalla de tabla Pokemon ordenable por todas las columnas solicitadas.

## Stack

- Angular 21
- TypeScript 5.9
- SCSS
- Arquitectura por dominio (`pokemon`) con datos mock desacoplados

## Como ejecutar

1. Instalar dependencias:

```bash
npm install
```

2. Arrancar en desarrollo:

```bash
npm start
```

3. Abrir:

```text
http://localhost:4200
```

## Scripts utiles

```bash
npm run build
npm run test -- --watch=false
npm run sync:pokemon-list
```

## Estructura principal

```text
.
|-- public/
|   |-- assets/
|   |   |-- arena-pattern.png
|   |   |-- champions-banner.png
|   |   `-- pokeball-emblem.png
|   `-- favicon.ico
|-- src/
|   |-- app/
|   |   |-- app.config.ts
|   |   |-- app.html
|   |   |-- app.routes.ts
|   |   |-- app.scss
|   |   |-- app.spec.ts
|   |   |-- app.ts
|   |   `-- pokemon/
|   |       |-- components/
|   |       |   |-- pokemon-table/
|   |       |   |   |-- pokemon-table.component.html
|   |       |   |   |-- pokemon-table.component.scss
|   |       |   |   `-- pokemon-table.component.ts
|   |       |   `-- pokemon-type-badge/
|   |       |       |-- pokemon-type-badge.component.html
|   |       |       |-- pokemon-type-badge.component.scss
|   |       |       `-- pokemon-type-badge.component.ts
|   |       |-- constants/
|   |       |   `-- pokemon-table-columns.ts
|   |       |-- data/
|   |       |   `-- pokemon.mock.ts
|   |       |-- enums/
|   |       |   `-- pokemon-type.enum.ts
|   |       |-- models/
|   |       |   |-- pokemon.model.ts
|   |       |   `-- sort-state.model.ts
|   |       |-- pages/
|   |       |   `-- pokemon-dashboard-page/
|   |       |       |-- pokemon-dashboard-page.component.html
|   |       |       |-- pokemon-dashboard-page.component.scss
|   |       |       `-- pokemon-dashboard-page.component.ts
|   |       |-- services/
|   |       |   `-- pokemon-data.service.ts
|   |       `-- utils/
|   |           |-- pokemon-sort.util.spec.ts
|   |           `-- pokemon-sort.util.ts
|   |-- index.html
|   |-- main.ts
|   `-- styles.scss
|-- angular.json
|-- package.json
|-- tools/
|   `-- generate-pokemon-mock.mjs
`-- tsconfig.json
```

## Donde editar los datos de ejemplo

Opciones:

- `src/app/pokemon/data/pokemon.mock.ts`
- Regenerar desde Serebii + PokeAPI:
  - `npm run sync:pokemon-list`
  - Fuente lista: `https://www.serebii.net/pokemonchampions/pokemon.shtml`

## Requisitos funcionales implementados

- Tabla Pokemon con columnas:
  - `nombre`
  - `tipo1`
  - `tipo2`
  - `hp`
  - `attackPhysical`
  - `attackSpecial`
  - `defensePhysical`
  - `defenseSpecial`
  - `speed`
- Ordenacion por todas las columnas con alternancia asc/desc.
- Indicador visual del sentido de ordenacion en cada cabecera.
- `Pokemon` modelado con los tipos pedidos.
- `PokemonType` como `enum`.
- Vista, logica de ordenacion y datos mock separados para facilitar filtros, busqueda y futuro backend.
- Estetica inspirada en Pokemon Champions con header tematico, PNGs e identidad visual dedicada.
