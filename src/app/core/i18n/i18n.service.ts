import { Injectable, signal } from '@angular/core';
import { AppLanguage, TranslationKey } from './i18n.types';
import { TRANSLATIONS } from './translations';

@Injectable({
  providedIn: 'root',
})
export class I18nService {
  private static readonly STORAGE_KEY = 'pokemonchampan-language';

  readonly language = signal<AppLanguage>(this.getInitialLanguage());

  readonly translate = (key: TranslationKey): string => TRANSLATIONS[this.language()][key];

  setLanguage(language: AppLanguage): void {
    this.language.set(language);

    if (typeof window !== 'undefined') {
      window.localStorage.setItem(I18nService.STORAGE_KEY, language);
    }
  }

  private getInitialLanguage(): AppLanguage {
    if (typeof window === 'undefined') {
      return 'es';
    }

    const stored = window.localStorage.getItem(I18nService.STORAGE_KEY);
    return stored === 'en' ? 'en' : 'es';
  }
}
