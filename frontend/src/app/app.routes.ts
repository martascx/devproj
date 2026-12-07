import { Routes } from '@angular/router';
import { authGuard } from './core/guards';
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
    ],
  },
  { path: '**', redirectTo: '' },
];
