import { PokemonType } from '../enums/pokemon-type.enum';

export type TypeMultiplier = 0 | 0.5 | 1 | 2;

interface TypeEffectivenessRule {
  strongAgainst?: readonly PokemonType[];
  weakAgainst?: readonly PokemonType[];
  noEffectAgainst?: readonly PokemonType[];
}

export const TYPE_CHART_ORDER: readonly PokemonType[] = [
  PokemonType.Normal,
  PokemonType.Fire,
  PokemonType.Water,
  PokemonType.Electric,
  PokemonType.Grass,
  PokemonType.Ice,
  PokemonType.Fighting,
  PokemonType.Poison,
  PokemonType.Ground,
  PokemonType.Flying,
  PokemonType.Psychic,
  PokemonType.Bug,
  PokemonType.Rock,
  PokemonType.Ghost,
  PokemonType.Dragon,
  PokemonType.Dark,
  PokemonType.Steel,
  PokemonType.Fairy,
];

const TYPE_EFFECTIVENESS_RULES: Record<PokemonType, TypeEffectivenessRule> = {
  [PokemonType.Normal]: {
    weakAgainst: [PokemonType.Rock, PokemonType.Steel],
    noEffectAgainst: [PokemonType.Ghost],
  },
  [PokemonType.Fire]: {
    strongAgainst: [PokemonType.Grass, PokemonType.Ice, PokemonType.Bug, PokemonType.Steel],
    weakAgainst: [PokemonType.Fire, PokemonType.Water, PokemonType.Rock, PokemonType.Dragon],
  },
  [PokemonType.Water]: {
    strongAgainst: [PokemonType.Fire, PokemonType.Ground, PokemonType.Rock],
    weakAgainst: [PokemonType.Water, PokemonType.Grass, PokemonType.Dragon],
  },
  [PokemonType.Electric]: {
    strongAgainst: [PokemonType.Water, PokemonType.Flying],
    weakAgainst: [PokemonType.Electric, PokemonType.Grass, PokemonType.Dragon],
    noEffectAgainst: [PokemonType.Ground],
  },
  [PokemonType.Grass]: {
    strongAgainst: [PokemonType.Water, PokemonType.Ground, PokemonType.Rock],
    weakAgainst: [
      PokemonType.Fire,
      PokemonType.Grass,
      PokemonType.Poison,
      PokemonType.Flying,
      PokemonType.Bug,
      PokemonType.Dragon,
      PokemonType.Steel,
    ],
  },
  [PokemonType.Ice]: {
    strongAgainst: [PokemonType.Grass, PokemonType.Ground, PokemonType.Flying, PokemonType.Dragon],
    weakAgainst: [PokemonType.Fire, PokemonType.Water, PokemonType.Ice, PokemonType.Steel],
  },
  [PokemonType.Fighting]: {
    strongAgainst: [
      PokemonType.Normal,
      PokemonType.Ice,
      PokemonType.Rock,
      PokemonType.Dark,
      PokemonType.Steel,
    ],
    weakAgainst: [
      PokemonType.Poison,
      PokemonType.Flying,
      PokemonType.Psychic,
      PokemonType.Bug,
      PokemonType.Fairy,
    ],
    noEffectAgainst: [PokemonType.Ghost],
  },
  [PokemonType.Poison]: {
    strongAgainst: [PokemonType.Grass, PokemonType.Fairy],
    weakAgainst: [
      PokemonType.Poison,
      PokemonType.Ground,
      PokemonType.Rock,
      PokemonType.Ghost,
    ],
    noEffectAgainst: [PokemonType.Steel],
  },
  [PokemonType.Ground]: {
    strongAgainst: [
      PokemonType.Fire,
      PokemonType.Electric,
      PokemonType.Poison,
      PokemonType.Rock,
      PokemonType.Steel,
    ],
    weakAgainst: [PokemonType.Grass, PokemonType.Bug],
    noEffectAgainst: [PokemonType.Flying],
  },
  [PokemonType.Flying]: {
    strongAgainst: [PokemonType.Grass, PokemonType.Fighting, PokemonType.Bug],
    weakAgainst: [PokemonType.Electric, PokemonType.Rock, PokemonType.Steel],
  },
  [PokemonType.Psychic]: {
    strongAgainst: [PokemonType.Fighting, PokemonType.Poison],
    weakAgainst: [PokemonType.Psychic, PokemonType.Steel],
    noEffectAgainst: [PokemonType.Dark],
  },
  [PokemonType.Bug]: {
    strongAgainst: [PokemonType.Grass, PokemonType.Psychic, PokemonType.Dark],
    weakAgainst: [
      PokemonType.Fire,
      PokemonType.Fighting,
      PokemonType.Poison,
      PokemonType.Flying,
      PokemonType.Ghost,
      PokemonType.Steel,
      PokemonType.Fairy,
    ],
  },
  [PokemonType.Rock]: {
    strongAgainst: [PokemonType.Fire, PokemonType.Ice, PokemonType.Flying, PokemonType.Bug],
    weakAgainst: [PokemonType.Fighting, PokemonType.Ground, PokemonType.Steel],
  },
  [PokemonType.Ghost]: {
    strongAgainst: [PokemonType.Psychic, PokemonType.Ghost],
    weakAgainst: [PokemonType.Dark],
    noEffectAgainst: [PokemonType.Normal],
  },
  [PokemonType.Dragon]: {
    strongAgainst: [PokemonType.Dragon],
    weakAgainst: [PokemonType.Steel],
    noEffectAgainst: [PokemonType.Fairy],
  },
  [PokemonType.Dark]: {
    strongAgainst: [PokemonType.Psychic, PokemonType.Ghost],
    weakAgainst: [PokemonType.Fighting, PokemonType.Dark, PokemonType.Fairy],
  },
  [PokemonType.Steel]: {
    strongAgainst: [PokemonType.Ice, PokemonType.Rock, PokemonType.Fairy],
    weakAgainst: [PokemonType.Fire, PokemonType.Water, PokemonType.Electric, PokemonType.Steel],
  },
  [PokemonType.Fairy]: {
    strongAgainst: [PokemonType.Fighting, PokemonType.Dragon, PokemonType.Dark],
    weakAgainst: [PokemonType.Fire, PokemonType.Poison, PokemonType.Steel],
  },
};

export const TYPE_CHART_MATRIX = buildTypeChartMatrix();

function buildTypeChartMatrix(): Record<PokemonType, Record<PokemonType, TypeMultiplier>> {
  const matrix = {} as Record<PokemonType, Record<PokemonType, TypeMultiplier>>;

  TYPE_CHART_ORDER.forEach((attacker) => {
    const row = {} as Record<PokemonType, TypeMultiplier>;

    TYPE_CHART_ORDER.forEach((defender) => {
      row[defender] = 1;
    });

    const rules = TYPE_EFFECTIVENESS_RULES[attacker];
    applyMultiplier(row, rules.strongAgainst, 2);
    applyMultiplier(row, rules.weakAgainst, 0.5);
    applyMultiplier(row, rules.noEffectAgainst, 0);

    matrix[attacker] = row;
  });

  return matrix;
}

function applyMultiplier(
  row: Record<PokemonType, TypeMultiplier>,
  targets: readonly PokemonType[] | undefined,
  multiplier: TypeMultiplier,
): void {
  if (!targets) {
    return;
  }

  targets.forEach((target) => {
    row[target] = multiplier;
  });
}

