import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { I18nService } from '../../../core/i18n/i18n.service';
import { PokemonTableComponent } from '../../components/pokemon-table/pokemon-table.component';
import { PokemonDataService } from '../../services/pokemon-data.service';

@Component({
  selector: 'app-pokemon-dashboard-page',
  imports: [PokemonTableComponent],
  templateUrl: './pokemon-dashboard-page.component.html',
  styleUrl: './pokemon-dashboard-page.component.scss',
})
export class PokemonDashboardPageComponent {
  private readonly pokemonDataService = inject(PokemonDataService);
  private readonly i18nService = inject(I18nService);

  protected readonly pokemons = toSignal(this.pokemonDataService.getPokemons(), {
    initialValue: [],
  });

  protected readonly totalPokemon = computed(() => this.pokemons().length);
  protected readonly t = this.i18nService.translate;
}
