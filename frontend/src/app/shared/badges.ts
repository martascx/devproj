import { Component, computed, input } from '@angular/core';

const statuses: Record<string, [string, string]> = {
  Pending: ['Pendente', 'warning'],
  'Approved - Awaiting License': ['Aprovado, à espera de licença', 'info'],
  Rejected: ['Rejeitado', 'danger'],
  Completed: ['Concluído', 'success'],
};

const urgencies: Record<string, [string, string]> = {
  Low: ['Baixa', 'success'],
  Medium: ['Média', 'warning'],
  High: ['Alta', 'danger'],
};

@Component({
  selector: 'app-status',
  template: `<span class="badge {{ info()[1] }}">{{ info()[0] }}</span>`,
})
export class StatusBadge {
  readonly status = input.required<string>();
  protected readonly info = computed(() => statuses[this.status()] ?? [this.status(), 'info']);
}

@Component({
  selector: 'app-urgency',
  template: `<span class="badge {{ info()[1] }}">{{ info()[0] }}</span>`,
})
export class UrgencyBadge {
  readonly urgency = input.required<string>();
  protected readonly info = computed(() => urgencies[this.urgency()] ?? [this.urgency(), 'info']);
}

// Nome em português de cada estado (para gráficos e listas)
export const statusLabels: Record<string, string> = Object.fromEntries(
  Object.entries(statuses).map(([status, [label]]) => [status, label]),
);

export const urgencyLabels: Record<string, string> = Object.fromEntries(
  Object.entries(urgencies).map(([urgency, [label]]) => [urgency, label]),
);
