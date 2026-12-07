import { Component, inject } from '@angular/core';
import { ThemeService } from '../core/theme.service';
import { Icon } from './icon';

// Botão pequeno para alternar entre modo escuro e claro
@Component({
  selector: 'app-theme-toggle',
  imports: [Icon],
  template: `
    <button
      type="button"
      class="icon-button"
      [attr.aria-label]="label()"
      [title]="label()"
      (click)="theme.toggle()"
    >
      <app-icon [name]="theme.theme() === 'dark' ? 'sun' : 'moon'" />
    </button>
  `,
})
export class ThemeToggle {
  protected readonly theme = inject(ThemeService);
  protected label() {
    return this.theme.theme() === 'dark' ? 'Mudar para modo claro' : 'Mudar para modo escuro';
  }
}
