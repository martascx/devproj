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
      { path: '', pathMatch: 'full', redirectTo: 'software' },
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
        path: 'admin',
        canActivate: [roleGuard('Administrator', 'Superadministrator')],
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
      {
        path: 'chief/supervision',
        canActivate: [roleGuard('Superadministrator')],
        loadComponent: () => import('./pages/supervision/supervision').then((m) => m.Supervision),
      },
    ],
  },
  { path: '**', redirectTo: '' },
];
