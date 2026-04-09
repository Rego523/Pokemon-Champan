import { NgFor } from '@angular/common';
import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { I18nService } from '../../../core/i18n/i18n.service';
import { AppLanguage, TranslationKey } from '../../../core/i18n/i18n.types';

interface NavItem {
  labelKey: TranslationKey;
  route: string;
  exact?: boolean;
}

@Component({
  selector: 'app-header',
  imports: [NgFor, RouterLink, RouterLinkActive],
  templateUrl: './app-header.component.html',
  styleUrl: './app-header.component.scss',
})
export class AppHeaderComponent {
  private readonly i18nService = inject(I18nService);

  protected readonly navItems: readonly NavItem[] = [
    { labelKey: 'nav_pokedex', route: '/pokemonchampan/pokedex', exact: true },
    { labelKey: 'nav_type_chart', route: '/pokemonchampan/typechart', exact: true },
    { labelKey: 'nav_battle_order', route: '/pokemonchampan/battleorder', exact: true },
    { labelKey: 'nav_higher_or_lower', route: '/pokemonchampan/higherorlower', exact: true },
  ];

  protected readonly currentLanguage = this.i18nService.language;
  protected readonly t = this.i18nService.translate;

  protected setLanguage(language: AppLanguage): void {
    this.i18nService.setLanguage(language);
  }
}
