import { Pokemon } from '../models/pokemon.model';
import { PokemonSortState } from '../models/sort-state.model';

const SORT_LOCALE = 'es';

export function sortPokemonList(
  pokemons: readonly Pokemon[],
  sortState: PokemonSortState,
): Pokemon[] {
  const directionFactor = sortState.direction === 'asc' ? 1 : -1;

  return [...pokemons].sort((a, b) => {
    const compared = comparePokemonByColumn(a, b, sortState.column);
    return compared * directionFactor;
  });
}

export function comparePokemonByColumn(
  pokemonA: Pokemon,
  pokemonB: Pokemon,
  column: PokemonSortState['column'],
): number {
  const valueA = pokemonA[column];
  const valueB = pokemonB[column];

  if (typeof valueA === 'number' && typeof valueB === 'number') {
    return valueA - valueB;
  }

  if (valueA === null && valueB === null) {
    return 0;
  }

  if (valueA === null) {
    return 1;
  }

  if (valueB === null) {
    return -1;
  }

  return String(valueA).localeCompare(String(valueB), SORT_LOCALE, {
    sensitivity: 'base',
  });
}
