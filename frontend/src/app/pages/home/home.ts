import { DatePipe } from '@angular/common';
import { httpResource } from '@angular/common/http';
import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { environment } from '../../../environments/environment';
import { AuthService } from '../../core/auth.service';
import { AdminMetrics, LicenseStock, MyLicense, RequestItem, roleLabels } from '../../core/models';
import { StatusBadge } from '../../shared/badges';
import { Skeleton } from '../../shared/table';

const api = environment.apiUrl;
const DAY = 24 * 60 * 60 * 1000;

@Component({
  selector: 'app-home',
  imports: [DatePipe, RouterLink, Skeleton, StatusBadge],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home {
  protected readonly auth = inject(AuthService);
  protected readonly firstName = computed(() => this.auth.user()?.name.split(' ')[0] ?? '');
  protected readonly roleLabel = computed(() => roleLabels[this.auth.user()?.role ?? 'Employee']);

  // Dados pessoais (todos os papéis)
  protected readonly myRequests = httpResource<RequestItem[]>(() => `${api}/requests/my`, { defaultValue: [] });
  protected readonly myLicenses = httpResource<MyLicense[]>(() => `${api}/licenses/my`, { defaultValue: [] });

  // Administrador: pedidos por decidir
  private readonly pending = httpResource<RequestItem[]>(
    () => (this.auth.isAdministrator() ? `${api}/requests?status=Pending` : undefined),
    { defaultValue: [] },
  );
  private readonly awaiting = httpResource<RequestItem[]>(
    () => (this.auth.isAdministrator() ? `${api}/requests?status=${encodeURIComponent('Approved - Awaiting License')}` : undefined),
    { defaultValue: [] },
  );

  // Administrador e chefe: stock; chefe: métricas
  private readonly lots = httpResource<LicenseStock[]>(() => (this.auth.isAdmin() ? `${api}/licenses` : undefined), {
    defaultValue: [],
  });
  protected readonly metrics = httpResource<AdminMetrics>(() => (this.auth.isChief() ? `${api}/admin/metrics` : undefined));

  protected readonly openRequests = computed(
    () => this.myRequests.value().filter((r) => r.status === 'Pending' || r.status === 'Approved - Awaiting License').length,
  );
  protected readonly activeLicenses = computed(() => this.myLicenses.value().length);
  protected readonly expiringSoon = computed(
    () =>
      this.myLicenses
        .value()
        .filter((l) => l.expirationDate && new Date(l.expirationDate).getTime() - Date.now() < 30 * DAY).length,
  );
  protected readonly recent = computed(() =>
    [...this.myRequests.value()].sort((a, b) => b.creationDateTime.localeCompare(a.creationDateTime)).slice(0, 5),
  );

  protected readonly toDecide = computed(() => {
    const me = this.auth.employeeId();
    return [...this.pending.value(), ...this.awaiting.value()].filter((r) => r.employeeId !== me);
  });
  protected readonly urgent = computed(() => this.toDecide().filter((r) => r.urgency === 'High').length);

  // Software com 2 ou menos licenças livres (somando os lotes)
  protected readonly lowStock = computed(() => {
    const bySoftware = new Map<string, number>();
    for (const l of this.lots.value()) bySoftware.set(l.softwareName, (bySoftware.get(l.softwareName) ?? 0) + l.stock);
    return [...bySoftware.entries()]
      .filter(([, stock]) => stock <= 2)
      .map(([name, stock]) => ({ name, stock }))
      .sort((a, b) => a.stock - b.stock);
  });
}
