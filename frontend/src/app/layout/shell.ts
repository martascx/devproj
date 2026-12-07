import { Component, computed, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../core/auth.service';
import { roleLabels } from '../core/models';
import { ThemeToggle } from '../shared/theme-toggle';

interface MenuItem {
  path: string;
  label: string;
  access: 'all' | 'admin' | 'chief';
}

// As opções do menu são acrescentadas à medida que as páginas são criadas
const menu: MenuItem[] = [
  { path: '/software', label: 'Software', access: 'all' },
  { path: '/my-requests', label: 'Os meus pedidos', access: 'all' },
  { path: '/my-licenses', label: 'As minhas licenças', access: 'all' },
];

@Component({
  selector: 'app-shell',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, ThemeToggle],
  templateUrl: './shell.html',
  styleUrl: './shell.css',
})
export class Shell {
  protected readonly auth = inject(AuthService);
  protected readonly roleLabel = computed(() => {
    const role = this.auth.user()?.role;
    return role ? roleLabels[role] : '';
  });
  protected readonly menu = computed(() =>
    menu.filter(
      (item) =>
        item.access === 'all' ||
        (item.access === 'admin' && this.auth.isAdmin()) ||
        (item.access === 'chief' && this.auth.isChief()),
    ),
  );
}
