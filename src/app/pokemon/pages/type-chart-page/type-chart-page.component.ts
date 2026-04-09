import { Component, computed, inject } from '@angular/core';
import { AppLanguage } from '../../../core/i18n/i18n.types';
import { I18nService } from '../../../core/i18n/i18n.service';
import { PokemonTypeBadgeComponent } from '../../components/pokemon-type-badge/pokemon-type-badge.component';
import { TYPE_CHART_MATRIX, TYPE_CHART_ORDER, TypeMultiplier } from '../../constants/type-chart.constants';
import { PokemonType } from '../../enums/pokemon-type.enum';

interface TypeChartCellViewModel {
  defender: PokemonType;
  multiplier: TypeMultiplier;
}

interface TypeChartRowViewModel {
  attacker: PokemonType;
  cells: TypeChartCellViewModel[];
}

const TYPE_LABELS: Record<AppLanguage, Record<PokemonType, string>> = {
  es: {
    [PokemonType.Normal]: 'Normal',
    [PokemonType.Fire]: 'Fuego',
    [PokemonType.Water]: 'Agua',
    [PokemonType.Electric]: 'Electrico',
    [PokemonType.Grass]: 'Planta',
    [PokemonType.Ice]: 'Hielo',
    [PokemonType.Fighting]: 'Lucha',
    [PokemonType.Poison]: 'Veneno',
    [PokemonType.Ground]: 'Tierra',
    [PokemonType.Flying]: 'Volador',
    [PokemonType.Psychic]: 'Psiquico',
    [PokemonType.Bug]: 'Bicho',
    [PokemonType.Rock]: 'Roca',
    [PokemonType.Ghost]: 'Fantasma',
    [PokemonType.Dragon]: 'Dragon',
    [PokemonType.Dark]: 'Siniestro',
    [PokemonType.Steel]: 'Acero',
    [PokemonType.Fairy]: 'Hada',
  },
  en: {
    [PokemonType.Normal]: 'Normal',
    [PokemonType.Fire]: 'Fire',
    [PokemonType.Water]: 'Water',
    [PokemonType.Electric]: 'Electric',
    [PokemonType.Grass]: 'Grass',
    [PokemonType.Ice]: 'Ice',
    [PokemonType.Fighting]: 'Fighting',
    [PokemonType.Poison]: 'Poison',
    [PokemonType.Ground]: 'Ground',
    [PokemonType.Flying]: 'Flying',
    [PokemonType.Psychic]: 'Psychic',
    [PokemonType.Bug]: 'Bug',
    [PokemonType.Rock]: 'Rock',
    [PokemonType.Ghost]: 'Ghost',
    [PokemonType.Dragon]: 'Dragon',
    [PokemonType.Dark]: 'Dark',
    [PokemonType.Steel]: 'Steel',
    [PokemonType.Fairy]: 'Fairy',
  },
};

const TYPE_SHORT_LABELS: Record<AppLanguage, Record<PokemonType, string>> = {
  es: {
    [PokemonType.Normal]: 'NOR',
    [PokemonType.Fire]: 'FUE',
    [PokemonType.Water]: 'AGU',
    [PokemonType.Electric]: 'ELE',
    [PokemonType.Grass]: 'PLA',
    [PokemonType.Ice]: 'HIE',
    [PokemonType.Fighting]: 'LUC',
    [PokemonType.Poison]: 'VEN',
    [PokemonType.Ground]: 'TIE',
    [PokemonType.Flying]: 'VOL',
    [PokemonType.Psychic]: 'PSI',
    [PokemonType.Bug]: 'BIC',
    [PokemonType.Rock]: 'ROC',
    [PokemonType.Ghost]: 'FAN',
    [PokemonType.Dragon]: 'DRA',
    [PokemonType.Dark]: 'SIN',
    [PokemonType.Steel]: 'ACE',
    [PokemonType.Fairy]: 'HAD',
  },
  en: {
    [PokemonType.Normal]: 'NOR',
    [PokemonType.Fire]: 'FIR',
    [PokemonType.Water]: 'WAT',
    [PokemonType.Electric]: 'ELE',
    [PokemonType.Grass]: 'GRA',
    [PokemonType.Ice]: 'ICE',
    [PokemonType.Fighting]: 'FIG',
    [PokemonType.Poison]: 'POI',
    [PokemonType.Ground]: 'GRO',
    [PokemonType.Flying]: 'FLY',
    [PokemonType.Psychic]: 'PSY',
    [PokemonType.Bug]: 'BUG',
    [PokemonType.Rock]: 'ROC',
    [PokemonType.Ghost]: 'GHO',
    [PokemonType.Dragon]: 'DRA',
    [PokemonType.Dark]: 'DAR',
    [PokemonType.Steel]: 'STE',
    [PokemonType.Fairy]: 'FAI',
  },
};

@Component({
  selector: 'app-type-chart-page',
  imports: [PokemonTypeBadgeComponent],
  templateUrl: './type-chart-page.component.html',
  styleUrl: './type-chart-page.component.scss',
})
export class TypeChartPageComponent {
  private readonly i18nService = inject(I18nService);

  protected readonly t = this.i18nService.translate;
  protected readonly language = this.i18nService.language;
  protected readonly typeOrder = TYPE_CHART_ORDER;

  protected readonly rows = computed<TypeChartRowViewModel[]>(() =>
    this.typeOrder.map((attacker) => ({
      attacker,
      cells: this.typeOrder.map((defender) => ({
        defender,
        multiplier: TYPE_CHART_MATRIX[attacker][defender],
      })),
    })),
  );

  protected readonly typeLabels = computed(() => TYPE_LABELS[this.language()]);
  protected readonly typeShortLabels = computed(() => TYPE_SHORT_LABELS[this.language()]);

  protected getTypeLabel(type: PokemonType): string {
    return this.typeLabels()[type];
  }

  protected getTypeShortLabel(type: PokemonType): string {
    return this.typeShortLabels()[type];
  }

  protected getMultiplierClass(multiplier: TypeMultiplier): string {
    if (multiplier === 2) {
      return 'multiplier--super';
    }

    if (multiplier === 0.5) {
      return 'multiplier--not-very';
    }

    if (multiplier === 0) {
      return 'multiplier--immune';
    }

    return 'multiplier--neutral';
  }

  protected getMultiplierLabel(multiplier: TypeMultiplier): string {
    if (multiplier === 2) {
      return 'x2';
    }

    if (multiplier === 0.5) {
      return 'x1/2';
    }

    if (multiplier === 0) {
      return 'x0';
    }

    return 'x1';
  }
}
