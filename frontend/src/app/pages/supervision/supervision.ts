import { DatePipe, DecimalPipe } from '@angular/common';
import { httpResource } from '@angular/common/http';
import { Component, computed } from '@angular/core';
import { environment } from '../../../environments/environment';
import { Activity, AdminMetrics } from '../../core/models';
import { StatusBadge } from '../../shared/badges';
import { Skeleton } from '../../shared/table';
import { actionLabels, entityLabels } from '../activity/activity';

@Component({
  selector: 'app-supervision',
  imports: [DatePipe, DecimalPipe, Skeleton, StatusBadge],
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

  protected readonly loading = computed(() => this.metrics.isLoading() || this.activity.isLoading());
  protected readonly failed = computed(() => !!(this.metrics.error() || this.activity.error()));

  // Tempo médio em dias (a API devolve horas)
  protected readonly averageDays = computed(() => (this.metrics.value()?.averageResolutionHours ?? 0) / 24);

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
