import { DatePipe } from '@angular/common';
import { HttpErrorResponse, httpResource } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { environment } from '../../../environments/environment';
import { apiError } from '../../core/api-error';
import { ApiService } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import { CountersService } from '../../core/counters.service';
import { RequestItem } from '../../core/models';
import { StatusBadge, UrgencyBadge, statusLabels, urgencyLabels } from '../../shared/badges';
import { exportCsv, ptDate } from '../../shared/csv';
import { Icon } from '../../shared/icon';
import { NotifyService } from '../../shared/notify';
import { Pager, Search, Skeleton, tableState } from '../../shared/table';

type Decision = 'approve' | 'reject';
type Tab = 'urgent' | 'pending' | 'awaiting' | 'history';

const urgencyRank: Record<string, number> = { High: 0, Medium: 1, Low: 2 };
const isOpen = (r: RequestItem) => r.status === 'Pending' || r.status === 'Approved - Awaiting License';
const time = (date: string) => new Date(date).getTime();
// Pedido com a ordem em que aparece na lista: em aberto por urgência e antiguidade; histórico do mais recente para o mais antigo
type Row = RequestItem & { order: number };

@Component({
  selector: 'app-admin-requests',
  imports: [DatePipe, FormsModule, Icon, Pager, Search, Skeleton, StatusBadge, UrgencyBadge],
  templateUrl: './admin-requests.html',
  styleUrl: './admin-requests.css',
})
export class AdminRequests {
  private readonly api = inject(ApiService);
  private readonly notify = inject(NotifyService);
  private readonly counters = inject(CountersService);
  private readonly route = inject(ActivatedRoute);
  protected readonly auth = inject(AuthService);

  protected readonly requests = httpResource<RequestItem[]>(() => `${environment.apiUrl}/requests`, {
    defaultValue: [],
  });

  protected readonly tab = signal<Tab>(this.initialTab());
  protected readonly tabs = computed(() => {
    const all = this.requests.value();
    const count = (test: (r: RequestItem) => boolean) => all.filter(test).length;
    return [
      { key: 'urgent' as Tab, label: 'Urgentes', count: count((r) => isOpen(r) && r.urgency === 'High'), alert: true },
      { key: 'pending' as Tab, label: 'Pendentes', count: count((r) => r.status === 'Pending'), alert: false },
      { key: 'awaiting' as Tab, label: 'À espera de licença', count: count((r) => r.status === 'Approved - Awaiting License'), alert: false },
      { key: 'history' as Tab, label: 'Histórico', count: count((r) => !isOpen(r)), alert: false },
    ];
  });

  private readonly rows = computed<Row[]>(() => {
    const tests: Record<Tab, (r: RequestItem) => boolean> = {
      urgent: (r) => isOpen(r) && r.urgency === 'High',
      pending: (r) => r.status === 'Pending',
      awaiting: (r) => r.status === 'Approved - Awaiting License',
      history: (r) => !isOpen(r),
    };
    return this.requests
      .value()
      .filter(tests[this.tab()])
      .map((r) => ({
        ...r,
        order: isOpen(r)
          ? (urgencyRank[r.urgency] ?? 3) * 1e13 + time(r.creationDateTime)
          : -time(r.conclusionDate ?? r.creationDateTime),
      }));
  });
  protected readonly table = tableState(
    () => this.rows(),
    (r) => `${r.requestId} ${r.employeeName} ${r.softwareName} ${r.userJustification ?? ''}`,
    { sort: 'order', pageSize: 8 },
  );

  // Pedido aberto no painel da direita (o primeiro da lista, se nenhum foi escolhido)
  private readonly selectedId = signal<number | null>(null);
  protected readonly current = computed(() => {
    const list = this.table.all();
    return list.find((r) => r.requestId === this.selectedId()) ?? list[0] ?? null;
  });
  protected readonly saving = signal(false);
  protected response = '';

  private initialTab(): Tab {
    const t = this.route.snapshot.queryParamMap.get('tab');
    return t === 'urgent' || t === 'pending' || t === 'awaiting' || t === 'history' ? t : 'pending';
  }

  setTab(tab: Tab) {
    this.tab.set(tab);
    this.table.goTo(1);
    this.selectedId.set(null);
    this.response = '';
  }

  select(request: RequestItem) {
    this.selectedId.set(request.requestId);
    this.response = '';
  }

  initials(name: string) {
    return name
      .split(' ')
      .filter(Boolean)
      .map((p) => p[0])
      .slice(0, 2)
      .join('')
      .toUpperCase();
  }

  // Dias que um pedido em aberto está à espera de decisão (null se já foi decidido)
  waitingDays(request: RequestItem) {
    if (!isOpen(request)) return null;
    return Math.floor((Date.now() - time(request.creationDateTime)) / (24 * 60 * 60 * 1000));
  }

  waiting(request: RequestItem) {
    const days = this.waitingDays(request);
    if (days === null) return '';
    return days === 0 ? 'hoje' : `há ${days} ${days === 1 ? 'dia' : 'dias'}`;
  }

  // Só pedidos em aberto e que não são do próprio administrador
  canDecide(request: RequestItem) {
    return isOpen(request) && request.employeeId !== this.auth.employeeId();
  }

  isUrgent(request: RequestItem) {
    return request.urgency === 'High' && isOpen(request);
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

  decide(decision: Decision) {
    const request = this.current();
    if (!request) return;
    const text = this.response.trim();
    if (decision === 'reject' && !text) return;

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
        this.selectedId.set(null);
        this.response = '';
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
