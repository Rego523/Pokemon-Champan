import { CommonModule } from '@angular/common';
import { Component, computed, inject, input } from '@angular/core';
import { I18nService } from '../../../core/i18n/i18n.service';
import { PokemonType } from '../../enums/pokemon-type.enum';

const TYPE_LABELS_EN: Record<PokemonType, string> = {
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
};

@Component({
  selector: 'app-pokemon-type-badge',
  imports: [CommonModule],
  templateUrl: './pokemon-type-badge.component.html',
  styleUrl: './pokemon-type-badge.component.scss',
})
export class PokemonTypeBadgeComponent {
  private readonly i18nService = inject(I18nService);

  readonly type = input<PokemonType | null>(null);
  readonly labelOverride = input<string | null>(null);
  readonly compact = input<boolean>(false);

  protected readonly cssClass = computed(() => {
    const currentType = this.type();
    return currentType ? `type--${currentType.toLowerCase()}` : 'type--none';
  });

  protected readonly label = computed(() => {
    const override = this.labelOverride();
    if (override) {
      return override;
    }

    const currentType = this.type();
    if (!currentType) {
      return this.i18nService.language() === 'en' ? 'No type' : 'Sin tipo';
    }

    return this.i18nService.language() === 'en' ? TYPE_LABELS_EN[currentType] : currentType;
  });
}
