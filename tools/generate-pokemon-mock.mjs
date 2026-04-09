import { writeFile } from 'node:fs/promises';

const SEREBII_URL = 'https://www.serebii.net/pokemonchampions/pokemon.shtml';
const SEREBII_BASE_URL = 'https://www.serebii.net';
const OUTPUT_FILE = 'src/app/pokemon/data/pokemon.mock.ts';

const TYPE_TO_ENUM_MEMBER = {
  normal: 'Normal',
  fire: 'Fire',
  water: 'Water',
  electric: 'Electric',
  grass: 'Grass',
  ice: 'Ice',
  fighting: 'Fighting',
  poison: 'Poison',
  ground: 'Ground',
  flying: 'Flying',
  psychic: 'Psychic',
  bug: 'Bug',
  rock: 'Rock',
  ghost: 'Ghost',
  dragon: 'Dragon',
  dark: 'Dark',
  steel: 'Steel',
  fairy: 'Fairy',
};

async function main() {
  const rows = await fetchSerebiiRows();
  const statsByRow = await fetchStatsByRow(rows);
  const fileContent = buildMockFile(rows, statsByRow);
  await writeFile(OUTPUT_FILE, fileContent, 'utf8');

  // eslint-disable-next-line no-console
  console.log(`Generated ${rows.length} rows in ${OUTPUT_FILE}`);
}

async function fetchSerebiiRows() {
  const response = await fetch(SEREBII_URL);
  if (!response.ok) {
    throw new Error(`Unable to fetch Serebii list: ${response.status}`);
  }

  const html = await response.text();
  const start = html.indexOf(
    '<p><h2>List of Available Pok&eacute;mon</h2></p><table class="tab" align="center">',
  );
  const end = html.indexOf('<div class="navheader">Game Names</div>');
  const section = html.slice(start, end);

  const rowRegex =
    /<tr>\s*<td align="center" class="fooinfo">\s*#(\d{4})\s*<\/td>[\s\S]*?<td align="center" class="fooinfo">\s*<a href="(\/pokedex-champions\/[^"]+\/)">([^<]+)<br \/><\/a>\s*<\/td>[\s\S]*?<td align="center" class="fooinfo">([\s\S]*?)<\/td>\s*<\/tr>/g;

  const rows = [];
  let match = rowRegex.exec(section);
  while (match !== null) {
    const types = [...match[4].matchAll(/\/pokemon\/([a-z-]+)\.shtml/g)].map((result) => result[1]);

    rows.push({
      dexNumber: Number(match[1]),
      detailsPath: match[2],
      name: sanitizeName(match[3].trim()),
      types,
    });

    match = rowRegex.exec(section);
  }

  if (rows.length === 0) {
    throw new Error('No rows parsed from Serebii list');
  }

  return rows;
}

async function fetchStatsByRow(rows) {
  const groupedRows = new Map();
  const statsByRow = new Array(rows.length);

  rows.forEach((row, rowIndex) => {
    const rowEntry = { row, rowIndex };
    const existing = groupedRows.get(row.detailsPath);
    if (existing) {
      existing.push(rowEntry);
      return;
    }

    groupedRows.set(row.detailsPath, [rowEntry]);
  });

  for (const [detailsPath, rowEntries] of groupedRows.entries()) {
    const response = await fetch(`${SEREBII_BASE_URL}${detailsPath}`);
    if (!response.ok) {
      throw new Error(`Unable to fetch details page ${detailsPath}: ${response.status}`);
    }

    const html = await response.text();
    const parsedStats = parseStatsFromDetailsPage(html);

    if (parsedStats.length < rowEntries.length) {
      throw new Error(
        `Not enough stats blocks for ${detailsPath}: expected ${rowEntries.length}, got ${parsedStats.length}`,
      );
    }

    if (parsedStats.length !== rowEntries.length) {
      // eslint-disable-next-line no-console
      console.warn(
        `Stats blocks mismatch for ${detailsPath}: rows=${rowEntries.length}, stats=${parsedStats.length}. Using first ${rowEntries.length}.`,
      );
    }

    rowEntries.forEach((entry, index) => {
      const stats = parsedStats[Math.min(index, parsedStats.length - 1)];
      statsByRow[entry.rowIndex] = stats;
    });
  }

  return statsByRow;
}

function parseStatsFromDetailsPage(html) {
  const statsRegex =
    /<td colspan="2"[^>]*class="fooinfo">Base Stats - Total:\s*\d+<\/td>\s*<td align="center" class="fooinfo">(\d+)<\/td>\s*<td align="center" class="fooinfo">(\d+)<\/td>\s*<td align="center" class="fooinfo">(\d+)<\/td>\s*<td align="center" class="fooinfo">(\d+)<\/td>\s*<td align="center" class="fooinfo">(\d+)<\/td>\s*<td align="center" class="fooinfo">(\d+)<\/td>/g;
  const parsedStats = [];

  let match = statsRegex.exec(html);
  while (match !== null) {
    parsedStats.push({
      hp: Number(match[1]),
      attackPhysical: Number(match[2]),
      defensePhysical: Number(match[3]),
      attackSpecial: Number(match[4]),
      defenseSpecial: Number(match[5]),
      speed: Number(match[6]),
    });
    match = statsRegex.exec(html);
  }

  if (parsedStats.length === 0) {
    throw new Error('No stats parsed from details page');
  }

  return parsedStats;
}

function buildMockFile(rows, statsByRow) {
  const lines = [];
  lines.push("import { PokemonType } from '../enums/pokemon-type.enum';");
  lines.push("import { Pokemon } from '../models/pokemon.model';");
  lines.push('');
  lines.push('export const POKEMON_MOCK_DATA: readonly Pokemon[] = [');

  rows.forEach((row, rowIndex) => {
    const stats = statsByRow[rowIndex];
    const tipo1 = toPokemonTypeEnum(row.types[0]);
    const tipo2 = row.types[1] ? toPokemonTypeEnum(row.types[1]) : 'null';

    if (!stats) {
      throw new Error(`Missing stats for #${row.dexNumber}`);
    }

    lines.push('  {');
    lines.push(`    dexNumber: ${row.dexNumber},`);
    lines.push(`    nombre: ${JSON.stringify(row.name)},`);
    lines.push(`    tipo1: ${tipo1},`);
    lines.push(`    tipo2: ${tipo2},`);
    lines.push(`    hp: ${stats.hp},`);
    lines.push(`    attackPhysical: ${stats.attackPhysical},`);
    lines.push(`    attackSpecial: ${stats.attackSpecial},`);
    lines.push(`    defensePhysical: ${stats.defensePhysical},`);
    lines.push(`    defenseSpecial: ${stats.defenseSpecial},`);
    lines.push(`    speed: ${stats.speed},`);
    lines.push('  },');
  });

  lines.push('];');
  lines.push('');
  return lines.join('\n');
}

function toPokemonTypeEnum(typeName) {
  const enumMember = TYPE_TO_ENUM_MEMBER[typeName];
  if (!enumMember) {
    throw new Error(`Unsupported type: ${typeName}`);
  }

  return `PokemonType.${enumMember}`;
}

function sanitizeName(name) {
  return name.replace(/\s+/g, ' ').trim();
}

await main();
