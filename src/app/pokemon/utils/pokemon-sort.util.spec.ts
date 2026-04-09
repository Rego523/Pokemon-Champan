import { PokemonType } from '../enums/pokemon-type.enum';
import { Pokemon } from '../models/pokemon.model';
import { PokemonSortState } from '../models/sort-state.model';
import { sortPokemonList } from './pokemon-sort.util';

const SAMPLE_POKEMON: readonly Pokemon[] = [
  {
    dexNumber: 25,
    nombre: 'Pikachu',
    tipo1: PokemonType.Electric,
    tipo2: null,
    hp: 35,
    attackPhysical: 55,
    attackSpecial: 50,
    defensePhysical: 40,
    defenseSpecial: 50,
    speed: 90,
  },
  {
    dexNumber: 1,
    nombre: 'Bulbasaur',
    tipo1: PokemonType.Grass,
    tipo2: PokemonType.Poison,
    hp: 45,
    attackPhysical: 49,
    attackSpecial: 65,
    defensePhysical: 49,
    defenseSpecial: 65,
    speed: 45,
  },
  {
    dexNumber: 4,
    nombre: 'Charmander',
    tipo1: PokemonType.Fire,
    tipo2: null,
    hp: 39,
    attackPhysical: 52,
    attackSpecial: 60,
    defensePhysical: 43,
    defenseSpecial: 50,
    speed: 65,
  },
];

describe('sortPokemonList', () => {
  it('should sort alphabetically ascending by nombre', () => {
    const sortState: PokemonSortState = { column: 'nombre', direction: 'asc' };

    const sorted = sortPokemonList(SAMPLE_POKEMON, sortState);

    expect(sorted.map((pokemon) => pokemon.nombre)).toEqual([
      'Bulbasaur',
      'Charmander',
      'Pikachu',
    ]);
  });

  it('should sort numerically descending by speed', () => {
    const sortState: PokemonSortState = { column: 'speed', direction: 'desc' };

    const sorted = sortPokemonList(SAMPLE_POKEMON, sortState);

    expect(sorted.map((pokemon) => pokemon.speed)).toEqual([90, 65, 45]);
  });

  it('should keep null tipo2 values grouped at the end for ascending sort', () => {
    const sortState: PokemonSortState = { column: 'tipo2', direction: 'asc' };

    const sorted = sortPokemonList(SAMPLE_POKEMON, sortState);

    expect(sorted.map((pokemon) => pokemon.nombre)).toEqual([
      'Bulbasaur',
      'Pikachu',
      'Charmander',
    ]);
  });
});
