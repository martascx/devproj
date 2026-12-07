import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../core/auth.service';
import { CountersService } from '../core/counters.service';
import { roleLabels } from '../core/models';
import { Icon } from '../shared/icon';
import { ThemeToggle } from '../shared/theme-toggle';

interface MenuItem {
  path: string;
  label: string;
  icon: string;
  access: 'all' | 'admin' | 'chief';
  count?: boolean; // mostra o número de pedidos por decidir
}

const menu: MenuItem[] = [
  { path: '/home', label: 'Início', icon: 'home', access: 'all' },
  { path: '/software', label: 'Software', icon: 'software', access: 'all' },
  { path: '/my-requests', label: 'Os meus pedidos', icon: 'requests', access: 'all' },
  { path: '/my-licenses', label: 'As minhas licenças', icon: 'key', access: 'all' },
  { path: '/admin/requests', label: 'Pedidos', icon: 'inbox', access: 'admin', count: true },
  { path: '/admin/licenses', label: 'Licenças atribuídas', icon: 'assigned', access: 'admin' },
  { path: '/stock', label: 'Stock de licenças', icon: 'stock', access: 'admin' },
  { path: '/chief/supervision', label: 'Supervisão da equipa', icon: 'chart', access: 'chief' },
  { path: '/stock', label: 'Software e stock', icon: 'stock', access: 'chief' },
  { path: '/chief/employees', label: 'Utilizadores', icon: 'users', access: 'chief' },
  { path: '/chief/activity', label: 'Atividade', icon: 'activity', access: 'chief' },
];

@Component({
  selector: 'app-shell',
  imports: [DatePipe, RouterOutlet, RouterLink, RouterLinkActive, Icon, ThemeToggle],
  templateUrl: './shell.html',
  styleUrl: './shell.css',
  host: { '(document:keydown.escape)': 'userMenu.set(false)' },
})
export class Shell {
  protected readonly auth = inject(AuthService);
  protected readonly counters = inject(CountersService);
  protected readonly today = new Date();
  protected readonly userMenu = signal(false);
  protected readonly roleLabel = computed(() => {
    const role = this.auth.user()?.role;
    return role ? roleLabels[role] : '';
  });
  protected readonly initials = computed(() =>
    (this.auth.user()?.name ?? '')
      .split(' ')
      .map((part) => part[0])
      .slice(0, 2)
      .join(''),
  );
  protected readonly menu = computed(() =>
    menu.filter(
      (item) =>
        item.access === 'all' ||
        (item.access === 'admin' && this.auth.isAdministrator()) ||
        (item.access === 'chief' && this.auth.isChief()),
    ),
  );
}
