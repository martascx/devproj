import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { apiError } from '../../core/api-error';
import { ApiService } from '../../core/api.service';
import { Software, Urgency } from '../../core/models';

@Component({
  selector: 'app-software',
  imports: [FormsModule],
  templateUrl: './software.html',
})
export class SoftwarePage {
  private readonly api = inject(ApiService);

  protected readonly software = signal<Software[]>([]);
  protected readonly loading = signal(true);
  protected readonly error = signal('');
  protected readonly success = signal('');
  protected readonly selected = signal<Software | null>(null);
  protected readonly saving = signal(false);
  protected urgency: Urgency = 'Medium';
  protected justification = '';

  constructor() {
    this.api.getSoftware().subscribe({
      next: (software) => {
        this.software.set(software);
        this.loading.set(false);
      },
      error: (error: HttpErrorResponse) => {
        this.error.set(apiError(error));
        this.loading.set(false);
      },
    });
  }

  open(software: Software) {
    this.selected.set(software);
    this.urgency = 'Medium';
    this.justification = '';
    this.error.set('');
    this.success.set('');
  }

  submit() {
    const software = this.selected();
    if (!software) return;

    this.saving.set(true);
    this.api
      .createRequest({ softwareId: software.softwareId, urgency: this.urgency, justification: this.justification.trim() })
      .subscribe({
        next: ({ id }) => {
          this.success.set(`Pedido n.º ${id} de ${software.name} criado. Pode acompanhá-lo em "Os meus pedidos".`);
          this.selected.set(null);
          this.saving.set(false);
        },
        error: (error: HttpErrorResponse) => {
          this.error.set(apiError(error));
          this.saving.set(false);
        },
      });
  }
}
