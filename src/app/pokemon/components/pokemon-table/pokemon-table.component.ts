import { CommonModule } from '@angular/common';
import { Component, computed, inject, input, signal } from '@angular/core';
import { TranslationKey } from '../../../core/i18n/i18n.types';
import { I18nService } from '../../../core/i18n/i18n.service';
import { POKEMON_TABLE_COLUMNS } from '../../constants/pokemon-table-columns';
import { Pokemon, PokemonSortableColumn } from '../../models/pokemon.model';
import { PokemonSortState, SortDirection } from '../../models/sort-state.model';
import {
  buildPokemonArtUrl,
  buildPokemonFormIndexMap,
  getPokemonArtUrl,
  getPokemonDisplayName,
} from '../../utils/pokemon-display.util';
import { comparePokemonByColumn, sortPokemonList } from '../../utils/pokemon-sort.util';
import { PokemonTypeBadgeComponent } from '../pokemon-type-badge/pokemon-type-badge.component';

interface RankedPokemonRow {
  pokemon: Pokemon;
  rank: number;
}

const ART_FALLBACK_ICON_URL = 'assets/pokeball-emblem.png';

@Component({
  selector: 'app-pokemon-table',
  imports: [CommonModule, PokemonTypeBadgeComponent],
  templateUrl: './pokemon-table.component.html',
  styleUrl: './pokemon-table.component.scss',
})
export class PokemonTableComponent {
  private readonly i18nService = inject(I18nService);

  readonly pokemons = input<readonly Pokemon[]>([]);

  protected readonly columns = POKEMON_TABLE_COLUMNS;
  protected readonly sortState = signal<PokemonSortState>({
    column: 'dexNumber',
    direction: 'asc',
  });
  protected readonly t = this.i18nService.translate;
  private readonly formIndexMap = computed(() => buildPokemonFormIndexMap(this.pokemons()));

  protected readonly sortedPokemons = computed(() =>
    sortPokemonList(this.pokemons(), this.sortState()),
  );

  protected readonly rankedRows = computed<RankedPokemonRow[]>(() => {
    const sorted = this.sortedPokemons();
    const sortedColumn = this.sortState().column;
    let currentRank = 0;

    return sorted.map((pokemon, index) => {
      if (index === 0) {
        currentRank = 1;
      } else {
        const previousPokemon = sorted[index - 1];
        const hasSameValue = comparePokemonByColumn(previousPokemon, pokemon, sortedColumn) === 0;
        if (!hasSameValue) {
          currentRank = index + 1;
        }
      }

      return {
        pokemon,
        rank: currentRank,
      };
    });
  });

  protected changeSort(column: PokemonSortableColumn): void {
    const currentSortState = this.sortState();
    const nextDirection: SortDirection =
      currentSortState.column === column && currentSortState.direction === 'asc'
        ? 'desc'
        : 'asc';

    this.sortState.set({
      column,
      direction: nextDirection,
    });
  }

  protected sortDirectionFor(column: PokemonSortableColumn): SortDirection | null {
    const currentSortState = this.sortState();
    return currentSortState.column === column ? currentSortState.direction : null;
  }

  protected getPokemonArtUrl(pokemon: Pokemon): string {
    return getPokemonArtUrl(pokemon, this.formIndexMap());
  }

  protected getPokemonDisplayName(pokemon: Pokemon): string {
    return getPokemonDisplayName(pokemon);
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

  protected getHeaderLabel(labelKey: TranslationKey): string {
    return this.t(labelKey);
  }

  protected shouldSplitHeader(labelKey: TranslationKey): boolean {
    return this.getHeaderLabel(labelKey).includes('_');
  }

  protected getSplitHeaderParts(labelKey: TranslationKey): string[] {
    return this.getHeaderLabel(labelKey).split('_');
  }

  protected trackByRow(index: number, row: RankedPokemonRow): string {
    return `${index}-${row.pokemon.dexNumber}-${row.pokemon.nombre}`;
  }
}
