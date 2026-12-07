import { DatePipe } from '@angular/common';
import { HttpErrorResponse, httpResource } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { environment } from '../../../environments/environment';
import { apiError } from '../../core/api-error';
import { ApiService } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import { RequestItem } from '../../core/models';
import { StatusBadge, UrgencyBadge, statusLabels, urgencyLabels } from '../../shared/badges';
import { CountersService } from '../../core/counters.service';
import { exportCsv, ptDate } from '../../shared/csv';
import { Icon } from '../../shared/icon';
import { Modal } from '../../shared/modal';
import { NotifyService } from '../../shared/notify';
import { Pager, Search, Skeleton, SortHeader, tableState } from '../../shared/table';

type Decision = 'approve' | 'reject';

@Component({
  selector: 'app-admin-requests',
  imports: [DatePipe, FormsModule, Icon, Modal, Pager, Search, Skeleton, SortHeader, StatusBadge, UrgencyBadge],
  templateUrl: './admin-requests.html',
})
export class AdminRequests {
  private readonly api = inject(ApiService);
  private readonly notify = inject(NotifyService);
  private readonly counters = inject(CountersService);
  protected readonly auth = inject(AuthService);

  protected readonly status = signal('Pending');
  protected readonly requests = httpResource<RequestItem[]>(
    () => `${environment.apiUrl}/requests${this.status() ? `?status=${encodeURIComponent(this.status())}` : ''}`,
    { defaultValue: [] },
  );
  protected readonly table = tableState(
    () => this.requests.value(),
    (r) => `${r.requestId} ${r.employeeName} ${r.softwareName} ${r.userJustification}`,
    { sort: 'creationDateTime', desc: true },
  );

  protected readonly selected = signal<{ request: RequestItem; decision: Decision } | null>(null);
  protected readonly saving = signal(false);
  protected justification = '';

  // Dias que um pedido em aberto está à espera de decisão (null se já foi decidido)
  waitingDays(request: RequestItem) {
    if (request.status !== 'Pending' && request.status !== 'Approved - Awaiting License') return null;
    return Math.floor((Date.now() - new Date(request.creationDateTime).getTime()) / (24 * 60 * 60 * 1000));
  }

  // Só pedidos em aberto e que não são do próprio administrador
  canDecide(request: RequestItem) {
    return (
      (request.status === 'Pending' || request.status === 'Approved - Awaiting License') &&
      request.employeeId !== this.auth.employeeId()
    );
  }

  export() {
    exportCsv('pedidos', this.table.all(), [
      ['N.º', (r) => r.requestId],
      ['Colaborador', (r) => r.employeeName],
      ['Software', (r) => r.softwareName],
      ['Urgência', (r) => urgencyLabels[r.urgency] ?? r.urgency],
      ['Estado', (r) => statusLabels[r.status] ?? r.status],
      ['Criado', (r) => ptDate(r.creationDateTime)],
      ['Concluído', (r) => ptDate(r.conclusionDate)],
      ['Justificação', (r) => r.userJustification],
      ['Resposta', (r) => r.adminJustification],
    ]);
  }

  open(request: RequestItem, decision: Decision) {
    this.selected.set({ request, decision });
    this.justification = '';
  }

  confirm() {
    const selected = this.selected();
    if (!selected) return;
    const { request, decision } = selected;
    const text = this.justification.trim();

    this.saving.set(true);
    const call =
      decision === 'approve'
        ? this.api.approveRequest(request.requestId, text || null)
        : this.api.rejectRequest(request.requestId, text);

    call.subscribe({
      next: () => {
        this.notify.success(
          decision === 'approve'
            ? `Pedido n.º ${request.requestId} aprovado. Se havia stock, a licença foi atribuída.`
            : `Pedido n.º ${request.requestId} rejeitado.`,
        );
        this.selected.set(null);
        this.saving.set(false);
        this.requests.reload();
        this.counters.reload();
      },
      error: (error: HttpErrorResponse) => {
        this.notify.error(apiError(error));
        this.saving.set(false);
      },
    });
  }
}
