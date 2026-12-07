import { DatePipe } from '@angular/common';
import { HttpErrorResponse, httpResource } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { environment } from '../../../environments/environment';
import { apiError } from '../../core/api-error';
import { ApiService } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import { LicenseStock, Software } from '../../core/models';

const today = () => new Date().toISOString().slice(0, 10);

@Component({
  selector: 'app-stock',
  imports: [DatePipe, FormsModule],
  templateUrl: './stock.html',
})
export class StockPage {
  private readonly api = inject(ApiService);
  protected readonly auth = inject(AuthService);

  protected readonly lots = httpResource<LicenseStock[]>(() => `${environment.apiUrl}/licenses`, {
    defaultValue: [],
  });
  // A lista de software só é precisa para o chefe criar lotes
  protected readonly software = httpResource<Software[]>(
    () => (this.auth.isChief() ? `${environment.apiUrl}/software` : undefined),
    { defaultValue: [] },
  );

  protected readonly adding = signal(false);
  protected readonly saving = signal(false);
  protected readonly error = signal('');
  protected readonly success = signal('');
  protected softwareId: number | null = null;
  protected quantity = 10;
  protected startDate = today();
  protected expirationDate = '';

  openAdd() {
    this.softwareId = null;
    this.quantity = 10;
    this.startDate = today();
    this.expirationDate = '';
    this.error.set('');
    this.success.set('');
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
          this.success.set(`Lote n.º ${id} criado com ${this.quantity} licenças.`);
          this.adding.set(false);
          this.saving.set(false);
          this.lots.reload();
        },
        error: (error: HttpErrorResponse) => {
          this.error.set(apiError(error));
          this.saving.set(false);
        },
      });
  }
}
