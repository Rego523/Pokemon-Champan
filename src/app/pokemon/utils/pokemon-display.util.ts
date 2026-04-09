import { Pokemon } from '../models/pokemon.model';

const HOME_ICON_BASE_URL = 'https://resource.pokemon-home.com/battledata/img/pokei128';
const NO_TYPE_VALUE = '-';

const REGIONAL_FORM_NAME_OVERRIDES: Record<number, Record<string, string>> = {
  26: {
    'Electric/Psychic': 'Raichu (Alola)',
  },
  38: {
    'Ice/Fairy': 'Ninetales (Alola)',
  },
  59: {
    'Fire/Rock': 'Arcanine (Hisui)',
  },
  80: {
    'Poison/Psychic': 'Slowbro (Galar)',
  },
  128: {
    'Fighting/-': 'Tauros (Paldea)',
  },
  157: {
    'Fire/Ghost': 'Typhlosion (Hisui)',
  },
  199: {
    'Poison/Psychic': 'Slowking (Galar)',
  },
  503: {
    'Water/Dark': 'Samurott (Hisui)',
  },
  571: {
    'Normal/Ghost': 'Zoroark (Hisui)',
  },
  618: {
    'Ground/Steel': 'Stunfisk (Galar)',
  },
  706: {
    'Steel/Dragon': 'Goodra (Hisui)',
  },
  713: {
    'Ice/Rock': 'Avalugg (Hisui)',
  },
  724: {
    'Grass/Fighting': 'Decidueye (Hisui)',
  },
};

export function buildPokemonFormIndexMap(pokemons: readonly Pokemon[]): WeakMap<Pokemon, number> {
  const map = new WeakMap<Pokemon, number>();
  const formIndexByDexAndSignature = new Map<number, Map<string, number>>();
  const nextFormIndexByDex = new Map<number, number>();

  pokemons.forEach((pokemon) => {
    const signature = getPokemonFormSignature(pokemon);
    let signatureMap = formIndexByDexAndSignature.get(pokemon.dexNumber);

    if (!signatureMap) {
      signatureMap = new Map<string, number>();
      formIndexByDexAndSignature.set(pokemon.dexNumber, signatureMap);
    }

    const existingIndex = signatureMap.get(signature);
    if (existingIndex !== undefined) {
      map.set(pokemon, existingIndex);
      return;
    }

    const nextIndex = nextFormIndexByDex.get(pokemon.dexNumber) ?? 0;
    signatureMap.set(signature, nextIndex);
    nextFormIndexByDex.set(pokemon.dexNumber, nextIndex + 1);
    map.set(pokemon, nextIndex);
  });

  return map;
}

export function getPokemonFormSignature(pokemon: Pokemon): string {
  return `${pokemon.nombre}|${getPokemonTypeSignature(pokemon)}`;
}

export function getPokemonTypeSignature(pokemon: Pokemon): string {
  const type2 = pokemon.tipo2 ?? NO_TYPE_VALUE;
  return `${pokemon.tipo1}/${type2}`;
}

export function getPokemonDisplayName(pokemon: Pokemon): string {
  const regionalOverride = REGIONAL_FORM_NAME_OVERRIDES[pokemon.dexNumber]?.[getPokemonTypeSignature(pokemon)];
  if (regionalOverride) {
    return regionalOverride;
  }

  return pokemon.nombre;
}

export function buildPokemonArtUrl(dexNumber: number, formIndex: number): string {
  const dexId = dexNumber.toString().padStart(4, '0');
  const formId = formIndex.toString().padStart(2, '0');
  return `${HOME_ICON_BASE_URL}/icon${dexId}_f${formId}_s0.png`;
}

export function getPokemonArtUrl(pokemon: Pokemon, formIndexMap: WeakMap<Pokemon, number>): string {
  return buildPokemonArtUrl(pokemon.dexNumber, formIndexMap.get(pokemon) ?? 0);
}

