import { PokemonSortableColumn, PokemonTableColumnKey } from '../models/pokemon.model';
import { TranslationKey } from '../../core/i18n/i18n.types';

export interface PokemonTableColumnDefinition {
  key: PokemonTableColumnKey;
  sortKey: PokemonSortableColumn | null;
  labelKey: TranslationKey;
  isNumeric: boolean;
}

export const POKEMON_TABLE_COLUMNS: readonly PokemonTableColumnDefinition[] = [
  { key: 'dexNumber', sortKey: 'dexNumber', labelKey: 'col_dex_number', isNumeric: true },
  { key: 'art', sortKey: null, labelKey: 'col_art', isNumeric: false },
  { key: 'nombre', sortKey: 'nombre', labelKey: 'col_name', isNumeric: false },
  { key: 'tipo1', sortKey: 'tipo1', labelKey: 'col_type_1', isNumeric: false },
  { key: 'tipo2', sortKey: 'tipo2', labelKey: 'col_type_2', isNumeric: false },
  { key: 'hp', sortKey: 'hp', labelKey: 'col_hp', isNumeric: true },
  { key: 'attackPhysical', sortKey: 'attackPhysical', labelKey: 'col_attack_physical', isNumeric: true },
  { key: 'attackSpecial', sortKey: 'attackSpecial', labelKey: 'col_attack_special', isNumeric: true },
  { key: 'defensePhysical', sortKey: 'defensePhysical', labelKey: 'col_defense_physical', isNumeric: true },
  { key: 'defenseSpecial', sortKey: 'defenseSpecial', labelKey: 'col_defense_special', isNumeric: true },
  { key: 'speed', sortKey: 'speed', labelKey: 'col_speed', isNumeric: true },
];
