import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { Session } from './models';

const STORAGE_KEY = 'session';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly session = signal<Session | null>(this.load());

  readonly user = this.session.asReadonly();
  readonly isAdmin = computed(() => {
    const role = this.session()?.role;
    return role === 'Administrator' || role === 'Superadministrator';
  });
  readonly isAdministrator = computed(() => this.session()?.role === 'Administrator');
  readonly isChief = computed(() => this.session()?.role === 'Superadministrator');
  // ID do utilizador, lido do token ("sub")
  readonly employeeId = computed(() => {
    const token = this.session()?.token;
    if (!token) return null;
    const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    return Number(JSON.parse(atob(payload)).sub);
  });

  login(email: string, password: string) {
    return this.http
      .post<Session>(`${environment.apiUrl}/auth/login`, { email, password })
      .pipe(
        tap((session) => {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
          this.session.set(session);
        }),
      );
  }

  logout() {
    localStorage.removeItem(STORAGE_KEY);
    this.session.set(null);
    this.router.navigate(['/login']);
  }

  // Recupera a sessão guardada, se ainda não expirou
  private load(): Session | null {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const session = JSON.parse(raw) as Session;
    if (new Date(session.expiresAt) <= new Date()) {
      localStorage.removeItem(STORAGE_KEY);
      return null;
    }
    return session;
  }
}
