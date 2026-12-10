import { DatePipe, DecimalPipe } from '@angular/common';
import { httpResource } from '@angular/common/http';
import { Component, computed } from '@angular/core';
import { RouterLink } from '@angular/router';
import { environment } from '../../../environments/environment';
import { isExpired, today } from '../../core/dates';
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

  protected readonly metrics = httpResource<AdminMetrics>(() => `${environment.apiUrl}/admin/metrics`);
  private readonly activity = httpResource<Activity[]>(() => `${environment.apiUrl}/admin/activity`, {
    defaultValue: [],
  });

  private readonly lots = httpResource<LicenseStock[]>(() => `${environment.apiUrl}/licenses`, { defaultValue: [] });

  protected readonly loading = computed(
    () => this.metrics.isLoading() || this.activity.isLoading() || this.lots.isLoading(),
  );
  protected readonly failed = computed(() => !!(this.metrics.error() || this.activity.error() || this.lots.error()));

  // Lotes que expiram nos próximos 90 dias. Um lote precisa de renovação quando o stock livre
  // dos outros lotes do mesmo software (que duram mais de 60 dias) não chega para as licenças em uso.
  protected readonly forecast = computed(() => {
    const daysUntil = (date: string) => Math.ceil((Date.parse(date.slice(0, 10)) - Date.parse(today())) / 86_400_000);
    const valid = this.lots.value().filter((l) => !isExpired(l.expirationDate));
    const rows = valid
      .filter((l) => l.expirationDate && daysUntil(l.expirationDate) <= 90)
      .map((l) => {
        const days = daysUntil(l.expirationDate!);
        const inUse = l.quantity - l.stock;
        const cover = valid
          .filter((o) => o.softwareId === l.softwareId && o.licenseId !== l.licenseId)
          .filter((o) => !o.expirationDate || daysUntil(o.expirationDate) > 60)
          .reduce((sum, o) => sum + o.stock, 0);
        return { ...l, days, inUse, cover, renew: inUse > cover };
      })
      .sort((a, b) => a.days - b.days);
    const within = (limit: number) => {
      const list = rows.filter((r) => r.days <= limit);
      return { limit, lots: list.length, licenses: list.reduce((sum, r) => sum + r.inUse, 0) };
    };
    return { rows, windows: [within(30), within(60), within(90)], toRenew: rows.filter((r) => r.renew).length };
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
      .slice(0, 15),
  );
}
