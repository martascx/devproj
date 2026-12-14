import { DatePipe, DecimalPipe, NgTemplateOutlet } from '@angular/common';
import { httpResource } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { environment } from '../../../environments/environment';
import { AuthService } from '../../core/auth.service';
import { daysUntil, isExpired, isNotStarted } from '../../core/dates';
import { expiryForecast } from '../../core/forecast';
import { CountersService } from '../../core/counters.service';
import { AdminMetrics, LicenseStock, MyLicense, RequestItem, roleLabels } from '../../core/models';
import { StatusBadge, statusLabels } from '../../shared/badges';
import { Icon } from '../../shared/icon';
import { Skeleton } from '../../shared/table';
import { NewSoftwareDialog } from '../stock/new-software';

const api = environment.apiUrl;

// Cor de cada estado no gráfico
const statusColors: Record<string, string> = {
  Pending: 'var(--warning)',
  'Approved - Awaiting License': 'var(--primary)',
  Completed: 'var(--success)',
  Rejected: 'var(--danger)',
};

@Component({
  selector: 'app-home',
  imports: [DatePipe, DecimalPipe, Icon, NewSoftwareDialog, NgTemplateOutlet, RouterLink, Skeleton, StatusBadge],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home {
  protected readonly auth = inject(AuthService);
  protected readonly counters = inject(CountersService);
  protected readonly firstName = computed(() => this.auth.user()?.name.split(' ')[0] ?? '');
  protected readonly roleLabel = computed(() => roleLabels[this.auth.user()?.role ?? 'Employee']);
  protected readonly addingSoftware = signal(false);

  // Dados pessoais (todos os papéis)
  protected readonly myRequests = httpResource<RequestItem[]>(() => `${api}/requests/my`, { defaultValue: [] });
  protected readonly myLicenses = httpResource<MyLicense[]>(() => `${api}/licenses/my`, { defaultValue: [] });

  // Administrador e chefe: stock; chefe: indicadores
  private readonly lots = httpResource<LicenseStock[]>(() => (this.auth.isAdmin() ? `${api}/licenses` : undefined), {
    defaultValue: [],
  });
  protected readonly metrics = httpResource<AdminMetrics>(() => (this.auth.isChief() ? `${api}/admin/metrics` : undefined));

  protected readonly openRequests = computed(
    () => this.myRequests.value().filter((r) => r.status === 'Pending' || r.status === 'Approved - Awaiting License').length,
  );
  protected readonly expiringSoon = computed(
    () =>
      this.myLicenses
        .value()
        .filter((l) => l.expirationDate && daysUntil(l.expirationDate) <= 30).length,
  );
  protected readonly recent = computed(() =>
    [...this.myRequests.value()].sort((a, b) => b.creationDateTime.localeCompare(a.creationDateTime)).slice(0, 5),
  );
  protected readonly urgent = this.counters.urgent;

  // Software com 2 ou menos licenças livres (somando os lotes ativos e válidos)
  protected readonly lowStock = computed(() => {
    const bySoftware = new Map<string, number>();
    for (const l of this.lots.value()) {
      if (!bySoftware.has(l.softwareName)) bySoftware.set(l.softwareName, 0);
      if (!isExpired(l.expirationDate) && !isNotStarted(l.startDate)) {
        bySoftware.set(l.softwareName, bySoftware.get(l.softwareName)! + l.stock);
      }
    }
    return [...bySoftware.entries()]
      .filter(([, stock]) => stock <= 2)
      .map(([name, stock]) => ({ name, stock }))
      .sort((a, b) => a.stock - b.stock);
  });

  // O que precisa de atenção: urgentes, pedidos por decidir, stock esgotado ou baixo e lotes a renovar
  protected readonly attention = computed(() => {
    type Item = {
      icon: string;
      text: string;
      count: number;
      link: string;
      queryParams?: Record<string, string>;
      tone: 'danger' | 'warning' | 'info';
    };
    const chief = this.auth.isChief();
    const plural = (n: number, one: string, many: string) => (n === 1 ? one : many);
    const items: Item[] = [];
    const m = this.metrics.value();

    const urgent = chief ? (m?.requestsByUrgency.find((u) => u.urgency === 'High')?.pending ?? 0) : this.counters.urgent();
    if (urgent) {
      items.push({
        icon: 'alert',
        tone: 'danger',
        count: urgent,
        link: chief ? '/chief/supervision' : '/admin/requests',
        queryParams: chief ? undefined : { tab: 'urgent' },
        text: plural(urgent, 'pedido de urgência alta por decidir', 'pedidos de urgência alta por decidir'),
      });
    }
    if (!chief) {
      const pending = this.counters.toDecide().filter((r) => r.status === 'Pending').length;
      const awaiting = this.counters.toDecide().filter((r) => r.status === 'Approved - Awaiting License').length;
      if (pending) {
        items.push({
          icon: 'requests',
          tone: 'warning',
          count: pending,
          link: '/admin/requests',
          queryParams: { tab: 'pending' },
          text: plural(pending, 'pedido pendente por decidir', 'pedidos pendentes por decidir'),
        });
      }
      if (awaiting) {
        items.push({
          icon: 'key',
          tone: 'info',
          count: awaiting,
          link: '/admin/requests',
          queryParams: { tab: 'awaiting' },
          text: plural(awaiting, 'pedido à espera de licença', 'pedidos à espera de licença'),
        });
      }
    }
    const out = this.lowStock().filter((s) => s.stock === 0).length;
    const low = this.lowStock().length - out;
    if (out) items.push({ icon: 'stock', tone: 'danger', count: out, link: '/stock', queryParams: { filter: 'out' }, text: plural(out, 'software esgotado', 'softwares esgotados') });
    if (low) items.push({ icon: 'stock', tone: 'warning', count: low, link: '/stock', queryParams: { filter: 'low' }, text: plural(low, 'software com pouco stock', 'softwares com pouco stock') });
    if (chief) {
      const renew = this.forecast().toRenew;
      if (renew) items.push({ icon: 'clock', tone: 'warning', count: renew, link: '/chief/supervision', text: plural(renew, 'lote a renovar', 'lotes a renovar') });
      const awaiting = m?.awaitingLicenseRequests ?? 0;
      if (awaiting) items.push({ icon: 'key', tone: 'info', count: awaiting, link: '/chief/supervision', text: plural(awaiting, 'pedido à espera de licença', 'pedidos à espera de licença') });
    }
    return items;
  });
  protected readonly forecast = computed(() => expiryForecast(this.lots.value()));

  // Gráfico circular dos pedidos por estado
  protected readonly statusChart = computed(() => {
    const list = this.metrics.value()?.requestsByStatus ?? [];
    const total = list.reduce((sum, s) => sum + s.count, 0) || 1;
    let start = 0;
    const slices = list.map((s) => {
      const percent = (s.count / total) * 100;
      const slice = {
        ...s,
        label: statusLabels[s.status] ?? s.status,
        color: statusColors[s.status] ?? 'var(--muted)',
        percent,
        from: start,
      };
      start += percent;
      return slice;
    });
    return {
      slices,
      gradient: `conic-gradient(${slices.map((s) => `${s.color} ${s.from}% ${s.from + s.percent}%`).join(', ')})`,
    };
  });

  // Ocupação do stock por software, mais ocupado primeiro
  protected readonly stockChart = computed(() =>
    (this.metrics.value()?.stockBySoftware ?? [])
      .map((s) => ({
        ...s,
        used: s.totalQuantity - s.availableStock,
        percent: s.totalQuantity ? ((s.totalQuantity - s.availableStock) / s.totalQuantity) * 100 : 0,
      }))
      .sort((a, b) => b.percent - a.percent),
  );

  softwareCreated() {
    this.metrics.reload();
    this.lots.reload();
  }
}
