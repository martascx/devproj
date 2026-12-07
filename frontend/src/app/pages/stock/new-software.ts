import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { apiError } from '../../core/api-error';
import { ApiService } from '../../core/api.service';
import { Modal } from '../../shared/modal';
import { NotifyService } from '../../shared/notify';

const today = () => new Date().toISOString().slice(0, 10);

// Chefe de equipa: põe um software novo no catálogo e cria logo o lote de licenças
@Component({
  selector: 'app-new-software',
  imports: [FormsModule, Modal],
  templateUrl: './new-software.html',
})
export class NewSoftwareDialog {
  private readonly api = inject(ApiService);
  private readonly notify = inject(NotifyService);

  readonly close = output<void>();
  readonly created = output<void>();

  protected readonly saving = signal(false);
  protected name = '';
  protected version = '';
  protected category = '';
  protected company = '';
  protected quantity = 10;
  protected startDate = today();
  protected expirationDate = '';

  protected valid() {
    return this.name.trim() && this.category.trim() && this.company.trim() && this.quantity >= 1 && this.startDate;
  }

  submit() {
    this.saving.set(true);
    this.api
      .createSoftware({
        name: this.name.trim(),
        version: this.version.trim() || null,
        category: this.category.trim(),
        company: this.company.trim(),
      })
      .subscribe({
        next: (software) =>
          this.api
            .createLicenseBatch({
              softwareId: software.softwareId,
              quantity: this.quantity,
              startDate: this.startDate,
              expirationDate: this.expirationDate || null,
            })
            .subscribe({
              next: () => this.finish(`${software.name} disponível com ${this.quantity} licenças para a equipa atribuir.`),
              // O software ficou criado: o lote pode ser criado depois em "+ Novo lote"
              error: (error: HttpErrorResponse) => {
                this.notify.error(`${software.name} foi adicionado, mas o lote falhou: ${apiError(error)}`);
                this.created.emit();
                this.close.emit();
              },
            }),
        error: (error: HttpErrorResponse) => {
          this.notify.error(apiError(error));
          this.saving.set(false);
        },
      });
  }

  private finish(message: string) {
    this.notify.success(message);
    this.created.emit();
    this.close.emit();
  }
}
