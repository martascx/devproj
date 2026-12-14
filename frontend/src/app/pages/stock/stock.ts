import { DatePipe } from '@angular/common';
import { HttpErrorResponse, httpResource } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { environment } from '../../../environments/environment';
import { apiError } from '../../core/api-error';
import { ApiService } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import { isExpired, isNotStarted, today } from '../../core/dates';
import { LicenseStock, Software } from '../../core/models';
import { exportCsv, ptDate } from '../../shared/csv';
import { Icon } from '../../shared/icon';
import { Modal } from '../../shared/modal';
import { NewSoftwareDialog } from './new-software';
import { NotifyService } from '../../shared/notify';
import { Pager, Search, Skeleton, SortHeader, tableState } from '../../shared/table';

@Component({
  selector: 'app-stock',
  imports: [DatePipe, FormsModule, Icon, Modal, NewSoftwareDialog, Pager, Search, Skeleton, SortHeader],
  templateUrl: './stock.html',
  styleUrl: './stock.css',
})
export class StockPage {
  private readonly api = inject(ApiService);
  private readonly notify = inject(NotifyService);
  private readonly route = inject(ActivatedRoute);
  protected readonly auth = inject(AuthService);

  protected readonly filter = signal(this.initialFilter());
  protected readonly lots = httpResource<LicenseStock[]>(() => `${environment.apiUrl}/licenses`, {
    defaultValue: [],
  });
  private readonly stockBySoftware = computed(() => {
    const map = new Map<string, number>();
    for (const l of this.lots.value()) {
      if (!map.has(l.softwareName)) map.set(l.softwareName, 0);
      if (!isExpired(l.expirationDate) && !isNotStarted(l.startDate)) {
        map.set(l.softwareName, map.get(l.softwareName)! + l.stock);
      }
    }
    return map;
  });
  private readonly filtered = computed(() => {
    const f = this.filter();
    const bySoftware = this.stockBySoftware();
    return this.lots.value().filter((l) => {
      if (!f) return true;
      const expired = isExpired(l.expirationDate);
      const notStarted = isNotStarted(l.startDate);
      const total = bySoftware.get(l.softwareName) ?? 0;
      if (f === 'expired') return expired;
      if (f === 'out') return total === 0;
      if (f === 'low') return !expired && !notStarted && l.stock > 0 && total > 0 && total <= 2;
      if (f === 'available') return !expired && !notStarted && l.stock > 0;
      return true;
    });
  });
  protected readonly table = tableState(() => this.filtered(), (l) => `${l.licenseId} ${l.softwareName}`, {
    sort: 'softwareName',
  });
  // A lista de software só é precisa para o chefe criar lotes
  protected readonly software = httpResource<Software[]>(
    () => (this.auth.isChief() ? `${environment.apiUrl}/software` : undefined),
    { defaultValue: [] },
  );

  protected readonly isExpired = isExpired;
  protected readonly isNotStarted = isNotStarted;
  protected readonly adding = signal(false);
  protected readonly addingSoftware = signal(false);
  protected readonly saving = signal(false);
  protected softwareId: number | null = null;
  protected quantity = 10;
  protected startDate = today();
  protected expirationDate = '';

  private initialFilter() {
    const f = this.route.snapshot.queryParamMap.get('filter');
    return f === 'out' || f === 'low' || f === 'available' || f === 'expired' ? f : '';
  }

  softwareCreated() {
    this.lots.reload();
    this.software.reload();
  }

  export() {
    exportCsv('stock-licencas', this.table.all(), [
      ['Lote', (l) => l.licenseId],
      ['Software', (l) => l.softwareName],
      ['Quantidade', (l) => l.quantity],
      ['Disponíveis', (l) => (isExpired(l.expirationDate) ? 'Expirado' : l.stock)],
      ['Início', (l) => ptDate(l.startDate)],
      ['Validade', (l) => ptDate(l.expirationDate)],
    ]);
  }

  openAdd() {
    this.softwareId = null;
    this.quantity = 10;
    this.startDate = today();
    this.expirationDate = '';
    this.adding.set(true);
  }

  submit() {
    if (!this.softwareId) return;
    this.saving.set(true);
    this.api
      .createLicenseBatch({
        softwareId: Number(this.softwareId),
        quantity: this.quantity,
        startDate: this.startDate,
        expirationDate: this.expirationDate || null,
      })
      .subscribe({
        next: ({ id }) => {
          this.notify.success(`Lote n.º ${id} criado com ${this.quantity} licenças.`);
          this.adding.set(false);
          this.saving.set(false);
          this.lots.reload();
        },
        error: (error: HttpErrorResponse) => {
          this.notify.error(apiError(error));
          this.saving.set(false);
        },
      });
  }
}
