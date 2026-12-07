import { HttpErrorResponse, httpResource } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { environment } from '../../../environments/environment';
import { apiError } from '../../core/api-error';
import { ApiService } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import { NewSoftware, Software, Urgency } from '../../core/models';

@Component({
  selector: 'app-software',
  imports: [FormsModule],
  templateUrl: './software.html',
})
export class SoftwarePage {
  private readonly api = inject(ApiService);
  protected readonly auth = inject(AuthService);

  protected readonly software = httpResource<Software[]>(() => `${environment.apiUrl}/software`, {
    defaultValue: [],
  });
  protected readonly error = signal('');
  protected readonly success = signal('');
  protected readonly saving = signal(false);

  // Pedido de licença
  protected readonly selected = signal<Software | null>(null);
  protected urgency: Urgency = 'Medium';
  protected justification = '';

  // Novo software (administradores e chefe de equipa)
  protected readonly adding = signal(false);
  protected newSoftware: NewSoftware = this.emptySoftware();

  open(software: Software) {
    this.adding.set(false);
    this.selected.set(software);
    this.urgency = 'Medium';
    this.justification = '';
    this.clearMessages();
  }

  openAdd() {
    this.selected.set(null);
    this.newSoftware = this.emptySoftware();
    this.adding.set(true);
    this.clearMessages();
  }

  submitRequest() {
    const software = this.selected();
    if (!software) return;

    this.saving.set(true);
    this.api
      .createRequest({ softwareId: software.softwareId, urgency: this.urgency, justification: this.justification.trim() })
      .subscribe({
        next: ({ id }) => this.done(`Pedido n.º ${id} de ${software.name} criado. Pode acompanhá-lo em "Os meus pedidos".`),
        error: (error: HttpErrorResponse) => this.failed(error),
      });
  }

  submitSoftware() {
    const s = this.newSoftware;
    this.saving.set(true);
    this.api
      .createSoftware({ ...s, name: s.name.trim(), version: s.version?.trim() || null })
      .subscribe({
        next: (created) => {
          this.done(`Software ${created.name} adicionado ao catálogo.`);
          this.software.reload();
        },
        error: (error: HttpErrorResponse) => this.failed(error),
      });
  }

  private done(message: string) {
    this.success.set(message);
    this.selected.set(null);
    this.adding.set(false);
    this.saving.set(false);
  }

  private failed(error: HttpErrorResponse) {
    this.error.set(apiError(error));
    this.saving.set(false);
  }

  private clearMessages() {
    this.error.set('');
    this.success.set('');
  }

  private emptySoftware(): NewSoftware {
    return { name: '', version: '', category: '', company: '' };
  }
}
