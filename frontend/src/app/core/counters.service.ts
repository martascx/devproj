import { httpResource } from '@angular/common/http';
import { Injectable, computed, inject } from '@angular/core';
import { environment } from '../../environments/environment';
import { AuthService } from './auth.service';
import { RequestItem } from './models';

// Pedidos que o administrador tem para decidir (contador do menu e página inicial)
@Injectable({ providedIn: 'root' })
export class CountersService {
  private readonly auth = inject(AuthService);
  private readonly requests = httpResource<RequestItem[]>(
    () => (this.auth.isAdministrator() ? `${environment.apiUrl}/requests` : undefined),
    { defaultValue: [] },
  );

  readonly toDecide = computed(() => {
    const me = this.auth.employeeId();
    return this.requests
      .value()
      .filter((r) => (r.status === 'Pending' || r.status === 'Approved - Awaiting License') && r.employeeId !== me);
  });

  // Dos pedidos por decidir, os de urgência alta
  readonly urgent = computed(() => this.toDecide().filter((r) => r.urgency === 'High').length);

  reload() {
    this.requests.reload();
  }
}
