import { DatePipe, DecimalPipe } from '@angular/common';
import { httpResource } from '@angular/common/http';
import { Component, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { environment } from '../../../environments/environment';
import { expiryForecast } from '../../core/forecast';
import { Activity, AdminMetrics, LicenseStock } from '../../core/models';
import { UrgencyBadge } from '../../shared/badges';
import { Skeleton } from '../../shared/table';
import { actionLabels, entityLabels } from '../activity/activity';

@Component({
  selector: 'app-supervision',
  imports: [DatePipe, DecimalPipe, RouterLink, Skeleton, UrgencyBadge],
  templateUrl: './supervision.html',
  styleUrl: './supervision.css',
})
export class Supervision {
  protected readonly actionLabels = actionLabels;
  protected readonly entityLabels = entityLabels;

  protected readonly tab = signal<'overview' | 'team' | 'stock'>('overview');
  protected readonly tabs = [
    { key: 'overview' as const, label: 'Visão geral' },
    { key: 'team' as const, label: 'Equipa' },
    { key: 'stock' as const, label: 'Stock e expirações' },
  ];

  protected readonly metrics = httpResource<AdminMetrics>(() => `${environment.apiUrl}/admin/metrics`);
  private readonly activity = httpResource<Activity[]>(() => `${environment.apiUrl}/admin/activity`, {
    defaultValue: [],
  });

  private readonly lots = httpResource<LicenseStock[]>(() => `${environment.apiUrl}/licenses`, { defaultValue: [] });

  protected readonly loading = computed(
    () => this.metrics.isLoading() || this.activity.isLoading() || this.lots.isLoading(),
  );
  protected readonly failed = computed(() => !!(this.metrics.error() || this.activity.error() || this.lots.error()));

  protected readonly forecast = computed(() => expiryForecast(this.lots.value()));

  // Tempo médio de resposta por urgência (a barra mais comprida é o maior tempo)
  protected readonly urgencyBars = computed(() => {
    const list = this.metrics.value()?.requestsByUrgency ?? [];
    const max = Math.max(1, ...list.map((u) => u.averageResolutionHours));
    return list.map((u) => ({ urgency: u.urgency, total: u.total, pending: u.pending, hours: u.averageResolutionHours, percent: (u.averageResolutionHours / max) * 100 }));
  });

  // Pedidos criados nos últimos 6 meses, contados a partir do registo de atividade
  protected readonly monthly = computed(() => {
    const now = new Date();
    const months = Array.from({ length: 6 }, (_, i) => new Date(now.getFullYear(), now.getMonth() - (5 - i), 1));
    const key = (d: Date) => d.getFullYear() * 12 + d.getMonth();
    const counts = new Map(months.map((m) => [key(m), 0]));
    for (const a of this.activity.value()) {
      if (a.action !== 'Create' || a.entity !== 'Request') continue;
      const k = key(new Date(a.registryDate));
      if (counts.has(k)) counts.set(k, counts.get(k)! + 1);
    }
    const max = Math.max(1, ...counts.values());
    return months.map((m) => ({
      label: m.toLocaleDateString('pt-PT', { month: 'short' }).replace('.', ''),
      count: counts.get(key(m))!,
      percent: (counts.get(key(m))! / max) * 100,
    }));
  });

  // Decisões de cada administrador, contadas a partir do registo de atividade
  protected readonly performance = computed(() => {
    const byAdmin = new Map<string, { approved: number; rejected: number; revoked: number }>();
    for (const a of this.activity.value()) {
      if (a.employeeRole !== 'Administrator') continue;
      const stats = byAdmin.get(a.employeeName) ?? { approved: 0, rejected: 0, revoked: 0 };
      if (a.action === 'Approve') stats.approved++;
      else if (a.action === 'Reject') stats.rejected++;
      else if (a.action === 'Revoke') stats.revoked++;
      byAdmin.set(a.employeeName, stats);
    }
    return [...byAdmin.entries()]
      .map(([name, s]) => {
        const decided = s.approved + s.rejected;
        return { name, ...s, decided, approvalRate: decided ? (s.approved / decided) * 100 : null };
      })
      .sort((a, b) => a.name.localeCompare(b.name));
  });

  // Últimas ações dos administradores
  protected readonly adminActivity = computed(() =>
    this.activity
      .value()
      .filter((a) => a.employeeRole === 'Administrator')
      .slice(0, 10),
  );
}
