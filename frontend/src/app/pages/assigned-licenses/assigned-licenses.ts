import { DatePipe } from '@angular/common';
import { HttpErrorResponse, httpResource } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { environment } from '../../../environments/environment';
import { apiError } from '../../core/api-error';
import { ApiService } from '../../core/api.service';
import { AssignedLicense } from '../../core/models';

@Component({
  selector: 'app-assigned-licenses',
  imports: [DatePipe, FormsModule],
  templateUrl: './assigned-licenses.html',
})
export class AssignedLicenses {
  private readonly api = inject(ApiService);

  // 'true' = ativas, 'false' = revogadas, '' = todas (filtro feito no browser)
  protected readonly active = signal('true');
  protected readonly licenses = httpResource<AssignedLicense[]>(() => `${environment.apiUrl}/licenses/assigned`, {
    defaultValue: [],
  });
  protected readonly filtered = computed(() =>
    this.licenses.value().filter((l) => this.active() === '' || String(l.isActive) === this.active()),
  );
  protected readonly error = signal('');
  protected readonly success = signal('');

  revoke(license: AssignedLicense) {
    if (!confirm(`Revogar a licença de ${license.softwareName} de ${license.employeeName}?`)) return;

    this.error.set('');
    this.success.set('');
    this.api.revokeLicense(license.employeeLicenseId).subscribe({
      next: () => {
        this.success.set(`Licença de ${license.softwareName} de ${license.employeeName} revogada.`);
        this.licenses.reload();
      },
      error: (error: HttpErrorResponse) => this.error.set(apiError(error)),
    });
  }
}
