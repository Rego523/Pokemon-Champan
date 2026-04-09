import { CommonModule } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { toSignal } from '@angular/core/rxjs-interop';
import { I18nService } from '../../../core/i18n/i18n.service';
import { TranslationKey } from '../../../core/i18n/i18n.types';
import { Pokemon } from '../../models/pokemon.model';
import { PokemonDataService } from '../../services/pokemon-data.service';
import {
  buildPokemonArtUrl,
  buildPokemonFormIndexMap,
  getPokemonArtUrl,
  getPokemonDisplayName,
  getPokemonTypeSignature,
} from '../../utils/pokemon-display.util';

type BattleOrderStatKey =
  | 'hp'
  | 'attackPhysical'
  | 'attackSpecial'
  | 'defensePhysical'
  | 'defenseSpecial'
  | 'speed';

interface BattleStatOption {
  key: BattleOrderStatKey;
  labelKey: TranslationKey;
}

interface BattleOrderCandidate {
  id: string;
  pokemon: Pokemon;
  displayName: string;
  optionLabel: string;
  artUrl: string;
}

interface OrderedSlotViewModel {
  candidate: BattleOrderCandidate | null;
  rank: number;
}

const ART_FALLBACK_ICON_URL = 'assets/pokeball-emblem.png';
const MAX_SELECTED_POKEMON = 12;
const BATTLE_ORDER_ROW_SIZE = 4;

const BATTLE_STAT_OPTIONS: readonly BattleStatOption[] = [
  { key: 'hp', labelKey: 'col_hp' },
  { key: 'attackPhysical', labelKey: 'col_attack_physical' },
  { key: 'attackSpecial', labelKey: 'col_attack_special' },
  { key: 'defensePhysical', labelKey: 'col_defense_physical' },
  { key: 'defenseSpecial', labelKey: 'col_defense_special' },
  { key: 'speed', labelKey: 'col_speed' },
];

@Component({
  selector: 'app-battle-order-page',
  imports: [CommonModule, FormsModule],
  templateUrl: './battle-order-page.component.html',
  styleUrl: './battle-order-page.component.scss',
})
export class BattleOrderPageComponent {
  private readonly pokemonDataService = inject(PokemonDataService);
  private readonly i18nService = inject(I18nService);

  protected readonly t = this.i18nService.translate;
  protected readonly statOptions = BATTLE_STAT_OPTIONS;
  protected readonly maxSelectedPokemon = MAX_SELECTED_POKEMON;
  protected readonly rowSize = BATTLE_ORDER_ROW_SIZE;

  protected readonly pokemons = toSignal(this.pokemonDataService.getPokemons(), {
    initialValue: [],
  });

  protected readonly selectedStat = signal<BattleOrderStatKey>('speed');
  protected readonly selectedPokemonIds = signal<string[]>([]);
  protected readonly errorKey = signal<TranslationKey | null>(null);

  protected searchQuery = '';

  private readonly formIndexMap = computed(() => buildPokemonFormIndexMap(this.pokemons()));

  protected readonly catalog = computed<BattleOrderCandidate[]>(() => {
    const formMap = this.formIndexMap();

    return this.pokemons().map((pokemon, index) => {
      const displayName = getPokemonDisplayName(pokemon);
      const dexText = `#${pokemon.dexNumber.toString().padStart(4, '0')}`;
      const typeSignature = getPokemonTypeSignature(pokemon);

      return {
        id: `${index}-${pokemon.dexNumber}-${pokemon.nombre}`,
        pokemon,
        displayName,
        optionLabel: `${displayName} ${dexText} [${typeSignature}]`,
        artUrl: getPokemonArtUrl(pokemon, formMap),
      };
    });
  });

  private readonly catalogById = computed(() => {
    const map = new Map<string, BattleOrderCandidate>();
    this.catalog().forEach((candidate) => {
      map.set(candidate.id, candidate);
    });
    return map;
  });

  protected readonly availableCandidates = computed(() => {
    const selectedIds = new Set(this.selectedPokemonIds());
    return this.catalog().filter((candidate) => !selectedIds.has(candidate.id));
  });

  protected readonly selectedCandidates = computed<BattleOrderCandidate[]>(() => {
    const byId = this.catalogById();
    return this.selectedPokemonIds()
      .map((id) => byId.get(id))
      .filter((candidate): candidate is BattleOrderCandidate => candidate !== undefined);
  });

  protected readonly orderedCandidates = computed<BattleOrderCandidate[]>(() => {
    const stat = this.selectedStat();

    return [...this.selectedCandidates()].sort((left, right) => {
      const statDiff = right.pokemon[stat] - left.pokemon[stat];
      if (statDiff !== 0) {
        return statDiff;
      }

      return left.displayName.localeCompare(right.displayName, 'es', {
        sensitivity: 'base',
      });
    });
  });

  protected readonly orderedSlots = computed<(BattleOrderCandidate | null)[]>(() => {
    const ordered = this.orderedCandidates();
    return Array.from({ length: this.maxSelectedPokemon }, (_, index) => ordered[index] ?? null);
  });

  protected readonly orderedRows = computed<OrderedSlotViewModel[][]>(() => {
    const slots = this.orderedSlots();
    const rows: OrderedSlotViewModel[][] = [];

    for (let start = 0; start < slots.length; start += this.rowSize) {
      const row: OrderedSlotViewModel[] = slots
        .slice(start, start + this.rowSize)
        .map((candidate, offset) => ({
          candidate,
          rank: start + offset + 1,
        }));
      rows.push(row);
    }

    return rows;
  });

  protected readonly selectedStatLabel = computed(() => {
    const selected = this.selectedStat();
    const option = this.statOptions.find((item) => item.key === selected);
    return option ? this.getStatOptionLabel(option.labelKey) : selected.toUpperCase();
  });

  protected addPokemon(): void {
    const query = this.searchQuery.trim();
    if (!query) {
      return;
    }

    if (this.selectedPokemonIds().length >= this.maxSelectedPokemon) {
      this.errorKey.set('battle_order_limit_reached');
      return;
    }

    const queryLower = query.toLowerCase();
    const candidate =
      this.availableCandidates().find((item) => item.optionLabel.toLowerCase() === queryLower) ??
      this.availableCandidates().find((item) => item.displayName.toLowerCase() === queryLower) ??
      this.availableCandidates().find((item) => item.optionLabel.toLowerCase().includes(queryLower));

    if (!candidate) {
      this.errorKey.set('battle_order_not_found');
      return;
    }

    this.selectedPokemonIds.update((ids) => [...ids, candidate.id]);
    this.searchQuery = '';
    this.errorKey.set(null);
  }

  protected removePokemon(candidateId: string): void {
    this.selectedPokemonIds.update((ids) => ids.filter((id) => id !== candidateId));
    this.errorKey.set(null);
  }

  protected getStatValue(candidate: BattleOrderCandidate): number {
    return candidate.pokemon[this.selectedStat()];
  }

  protected getErrorMessage(): string {
    const key = this.errorKey();
    return key ? this.t(key) : '';
  }

  protected getStatOptionLabel(labelKey: TranslationKey): string {
    return this.t(labelKey).replaceAll('_', ' ').toUpperCase();
  }

  protected handlePokemonArtError(event: Event): void {
    const image = event.target as HTMLImageElement | null;
    if (!image) {
      return;
    }

    const dexNumber = Number(image.dataset['dexNumber']);
    const fallbackStep = image.dataset['fallbackStep'] ?? '0';
    const baseArtUrl = Number.isFinite(dexNumber)
      ? buildPokemonArtUrl(dexNumber, 0)
      : ART_FALLBACK_ICON_URL;

    if (fallbackStep === '0' && image.src !== baseArtUrl) {
      image.dataset['fallbackStep'] = '1';
      image.src = baseArtUrl;
      return;
    }

    if (fallbackStep !== '2') {
      image.dataset['fallbackStep'] = '2';
      image.src = ART_FALLBACK_ICON_URL;
    }
  }
}

