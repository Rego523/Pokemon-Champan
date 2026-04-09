import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { I18nService } from './core/i18n/i18n.service';
import { AppHeaderComponent } from './layout/components/app-header/app-header.component';
import { LegalFooterComponent } from './layout/components/legal-footer/legal-footer.component';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, AppHeaderComponent, LegalFooterComponent],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  private readonly i18nService = inject(I18nService);
  protected readonly currentLanguage = this.i18nService.language;
}
