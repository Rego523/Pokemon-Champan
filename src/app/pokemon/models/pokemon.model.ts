import { PokemonType } from '../enums/pokemon-type.enum';

export interface Pokemon {
  dexNumber: number;
  nombre: string;
  tipo1: PokemonType;
  tipo2: PokemonType | null;
  hp: number;
  attackPhysical: number;
  attackSpecial: number;
  defensePhysical: number;
  defenseSpecial: number;
  speed: number;
}

export type PokemonSortableColumn = keyof Pokemon;
export type PokemonTableColumnKey = PokemonSortableColumn | 'art';
