import { Component, inject } from '@angular/core';
import { I18nService } from '../../../core/i18n/i18n.service';

@Component({
  selector: 'app-legal-footer',
  templateUrl: './legal-footer.component.html',
  styleUrl: './legal-footer.component.scss',
})
export class LegalFooterComponent {
  private readonly i18nService = inject(I18nService);
  protected readonly t = this.i18nService.translate;
}
