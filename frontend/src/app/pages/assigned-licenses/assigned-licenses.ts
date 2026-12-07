import { DatePipe } from '@angular/common';
import { HttpErrorResponse, httpResource } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { environment } from '../../../environments/environment';
import { apiError } from '../../core/api-error';
import { ApiService } from '../../core/api.service';
import { isExpired } from '../../core/dates';
import { AssignedLicense } from '../../core/models';
import { exportCsv, ptDate } from '../../shared/csv';
import { Icon } from '../../shared/icon';
import { Modal } from '../../shared/modal';
import { NotifyService } from '../../shared/notify';
import { Pager, Search, Skeleton, SortHeader, tableState } from '../../shared/table';

type LicenseState = 'active' | 'expired' | 'revoked';
const stateLabels: Record<LicenseState, string> = { active: 'Ativa', expired: 'Expirada', revoked: 'Revogada' };

@Component({
  selector: 'app-assigned-licenses',
  imports: [DatePipe, FormsModule, Icon, Modal, Pager, Search, Skeleton, SortHeader],
  templateUrl: './assigned-licenses.html',
})
export class AssignedLicenses {
  private readonly api = inject(ApiService);
  private readonly notify = inject(NotifyService);

  // Filtro por estado: ativas, expiradas, revogadas ou todas
  protected readonly active = signal<'' | LicenseState>('active');
  protected readonly licenses = httpResource<AssignedLicense[]>(() => `${environment.apiUrl}/licenses/assigned`, {
    defaultValue: [],
  });
  private readonly filtered = computed(() =>
    this.licenses.value().filter((l) => this.active() === '' || this.state(l) === this.active()),
  );
  protected readonly table = tableState(
    () => this.filtered(),
    (l) => `${l.employeeName} ${l.softwareName} ${l.email ?? ''}`,
    { sort: 'startDate', desc: true },
  );

  protected readonly revoking = signal<AssignedLicense | null>(null);
  protected readonly saving = signal(false);

  state(license: AssignedLicense): LicenseState {
    if (!license.isActive) return 'revoked';
    return isExpired(license.expirationDate) ? 'expired' : 'active';
  }

  export() {
    exportCsv('licencas-atribuidas', this.table.all(), [
      ['Colaborador', (l) => l.employeeName],
      ['Software', (l) => l.softwareName],
      ['Email', (l) => l.email],
      ['Início', (l) => ptDate(l.startDate)],
      ['Validade', (l) => ptDate(l.expirationDate)],
      ['Estado', (l) => stateLabels[this.state(l)]],
      ['Revogada em', (l) => ptDate(l.revokeDate)],
    ]);
  }

  revoke() {
    const license = this.revoking();
    if (!license) return;

    this.saving.set(true);
    this.api.revokeLicense(license.employeeLicenseId).subscribe({
      next: () => {
        this.notify.success(`Licença de ${license.softwareName} de ${license.employeeName} revogada.`);
        this.revoking.set(null);
        this.saving.set(false);
        this.licenses.reload();
      },
      error: (error: HttpErrorResponse) => {
        this.notify.error(apiError(error));
        this.saving.set(false);
      },
    });
  }
}
