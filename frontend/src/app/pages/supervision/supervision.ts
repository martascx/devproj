import { DatePipe, DecimalPipe } from '@angular/common';
import { httpResource } from '@angular/common/http';
import { Component, computed, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { environment } from '../../../environments/environment';
import { Activity, Employee, RequestItem, roleLabels } from '../../core/models';
import { StatusBadge, UrgencyBadge } from '../../shared/badges';
import { actionLabels, entityLabels } from '../activity/activity';

const DAY = 24 * 60 * 60 * 1000;
const open = ['Pending', 'Approved - Awaiting License'];
const urgencyOrder: Record<string, number> = { High: 0, Medium: 1, Low: 2 };

// Dias entre a criação e a conclusão de um pedido
const responseDays = (r: RequestItem) =>
  (new Date(r.conclusionDate!).getTime() - new Date(r.creationDateTime).getTime()) / DAY;

const average = (values: number[]) =>
  values.length ? values.reduce((sum, v) => sum + v, 0) / values.length : null;

@Component({
  selector: 'app-supervision',
  imports: [DatePipe, DecimalPipe, FormsModule, StatusBadge, UrgencyBadge],
  templateUrl: './supervision.html',
  styleUrl: './supervision.css',
})
export class Supervision {
  protected readonly roleLabels = roleLabels;
  protected readonly actionLabels = actionLabels;
  protected readonly entityLabels = entityLabels;

  private readonly requests = httpResource<RequestItem[]>(() => `${environment.apiUrl}/requests`, {
    defaultValue: [],
  });
  private readonly employees = httpResource<Employee[]>(() => `${environment.apiUrl}/employees`, {
    defaultValue: [],
  });
  private readonly activity = httpResource<Activity[]>(() => `${environment.apiUrl}/activity?take=500`, {
    defaultValue: [],
  });

  protected readonly loading = computed(
    () => this.requests.isLoading() || this.employees.isLoading() || this.activity.isLoading(),
  );
  protected readonly failed = computed(
    () => !!(this.requests.error() || this.employees.error() || this.activity.error()),
  );

  // Resumo de todos os pedidos
  protected readonly summary = computed(() => {
    const all = this.requests.value();
    const count = (status: string) => all.filter((r) => r.status === status).length;
    const concluded = all.filter((r) => r.conclusionDate);
    return {
      pending: count('Pending'),
      awaiting: count('Approved - Awaiting License'),
      completed: count('Completed'),
      rejected: count('Rejected'),
      averageDays: average(concluded.map(responseDays)),
    };
  });

  private readonly admins = computed(() =>
    this.employees.value().filter((e) => e.role !== 'Employee'),
  );

  // Desempenho de cada administrador nos pedidos que decidiu
  protected readonly performance = computed(() =>
    this.admins().map((admin) => {
      const decided = this.requests.value().filter((r) => r.adminId === admin.employeeId);
      const approved = decided.filter((r) => r.status !== 'Rejected').length;
      return {
        admin,
        decided: decided.length,
        approved,
        rejected: decided.length - approved,
        approvalRate: decided.length ? (approved / decided.length) * 100 : null,
        averageDays: average(decided.filter((r) => r.conclusionDate).map(responseDays)),
      };
    }),
  );

  // Pedidos em aberto há mais de X dias, os mais urgentes e antigos primeiro
  protected readonly staleDays = signal(7);
  protected readonly stale = computed(() => {
    const now = Date.now();
    return this.requests
      .value()
      .filter((r) => open.includes(r.status))
      .map((r) => ({ ...r, days: Math.floor((now - new Date(r.creationDateTime).getTime()) / DAY) }))
      .filter((r) => r.days >= this.staleDays())
      .sort((a, b) => urgencyOrder[a.urgency] - urgencyOrder[b.urgency] || b.days - a.days);
  });

  // Últimas ações dos administradores
  protected readonly adminActivity = computed(() => {
    const ids = new Set(this.admins().map((a) => a.employeeId));
    return this.activity.value().filter((a) => ids.has(a.employeeId)).slice(0, 15);
  });
}
