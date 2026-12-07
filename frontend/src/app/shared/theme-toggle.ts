import { Component, inject } from '@angular/core';
import { ThemeService } from '../core/theme.service';

@Component({
  selector: 'app-theme-toggle',
  template: `
    <button type="button" (click)="theme.toggle()">
      {{ theme.theme() === 'dark' ? '☀ Modo claro' : '☾ Modo escuro' }}
    </button>
  `,
  styles: `
    button { width: 100%; background: transparent; border-color: currentColor; color: inherit; }
    button:hover:not(:disabled) { background: rgba(155, 93, 229, 0.2); border-color: currentColor; }
  `,
})
export class ThemeToggle {
  protected readonly theme = inject(ThemeService);
}
