import { Routes } from '@angular/router';
import { authGuard, roleGuard } from './core/guards';
import { Shell } from './layout/shell';

export const routes: Routes = [
  { path: 'login', loadComponent: () => import('./pages/login/login').then((m) => m.Login) },
  {
    path: '',
    component: Shell,
    canActivate: [authGuard],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'home' },
      { path: 'home', loadComponent: () => import('./pages/home/home').then((m) => m.Home) },
      {
        path: 'software',
        loadComponent: () => import('./pages/software/software').then((m) => m.SoftwarePage),
      },
      {
        path: 'my-requests',
        loadComponent: () => import('./pages/my-requests/my-requests').then((m) => m.MyRequests),
      },
      {
        path: 'my-licenses',
        loadComponent: () => import('./pages/my-licenses/my-licenses').then((m) => m.MyLicenses),
      },
      {
        path: 'stock',
        canActivate: [roleGuard('Administrator', 'Superadministrator')],
        loadComponent: () => import('./pages/stock/stock').then((m) => m.StockPage),
      },
      // Operação diária: só o Administrador
      {
        path: 'admin',
        canActivate: [roleGuard('Administrator')],
        children: [
          {
            path: 'requests',
            loadComponent: () => import('./pages/admin-requests/admin-requests').then((m) => m.AdminRequests),
          },
          {
            path: 'licenses',
            loadComponent: () =>
              import('./pages/assigned-licenses/assigned-licenses').then((m) => m.AssignedLicenses),
          },
        ],
      },
      // Supervisão: só o chefe de equipa
      {
        path: 'chief',
        canActivate: [roleGuard('Superadministrator')],
        children: [
          {
            path: 'supervision',
            loadComponent: () => import('./pages/supervision/supervision').then((m) => m.Supervision),
          },
          {
            path: 'employees',
            loadComponent: () => import('./pages/employees/employees').then((m) => m.Employees),
          },
          {
            path: 'activity',
            loadComponent: () => import('./pages/activity/activity').then((m) => m.ActivityPage),
          },
        ],
      },
    ],
  },
  { path: '**', redirectTo: '' },
];
