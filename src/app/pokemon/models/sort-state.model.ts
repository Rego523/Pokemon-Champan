import { PokemonSortableColumn } from './pokemon.model';

export type SortDirection = 'asc' | 'desc';

export interface PokemonSortState {
  column: PokemonSortableColumn;
  direction: SortDirection;
}
