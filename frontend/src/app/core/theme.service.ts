import { Injectable, effect, signal } from '@angular/core';

export type Theme = 'dark' | 'light';
const STORAGE_KEY = 'theme';

// Modo escuro por defeito; a escolha fica guardada no browser
@Injectable({ providedIn: 'root' })
export class ThemeService {
  readonly theme = signal<Theme>(localStorage.getItem(STORAGE_KEY) === 'light' ? 'light' : 'dark');

  constructor() {
    effect(() => {
      document.documentElement.dataset['theme'] = this.theme();
      localStorage.setItem(STORAGE_KEY, this.theme());
    });
  }

  toggle() {
    this.theme.update((theme) => (theme === 'dark' ? 'light' : 'dark'));
  }
}
