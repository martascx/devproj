import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ThemeService } from './core/theme.service';
import { Toasts } from './shared/notify';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Toasts],
  template: '<router-outlet /><app-toasts />',
})
export class App {
  // Aplica o modo guardado logo ao arrancar
  private readonly theme = inject(ThemeService);
}
