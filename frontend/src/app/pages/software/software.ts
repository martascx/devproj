import { HttpErrorResponse, httpResource } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { environment } from '../../../environments/environment';
import { apiError } from '../../core/api-error';
import { ApiService } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import { NewSoftware, Software, Urgency } from '../../core/models';
import { Modal } from '../../shared/modal';
import { NewSoftwareDialog } from '../stock/new-software';
import { NotifyService } from '../../shared/notify';
import { Pager, Search, Skeleton, SortHeader, tableState } from '../../shared/table';

@Component({
  selector: 'app-software',
  imports: [FormsModule, Modal, NewSoftwareDialog, Pager, Search, Skeleton, SortHeader],
  templateUrl: './software.html',
})
export class SoftwarePage {
  private readonly api = inject(ApiService);
  private readonly notify = inject(NotifyService);
  protected readonly auth = inject(AuthService);

  protected readonly software = httpResource<Software[]>(() => `${environment.apiUrl}/software`, {
    defaultValue: [],
  });
  protected readonly table = tableState(
    () => this.software.value(),
    (s) => `${s.name} ${s.category} ${s.company}`,
    { sort: 'name' },
  );
  protected readonly saving = signal(false);

  // Pedido de licença
  protected readonly selected = signal<Software | null>(null);
  protected urgency: Urgency = 'Medium';
  protected justification = '';

  // Novo software (administradores e chefe de equipa)
  protected readonly adding = signal(false);
  protected readonly addingForTeam = signal(false);
  protected newSoftware: NewSoftware = this.emptySoftware();

  // Urgência alta exige justificação; nas outras é opcional
  protected get justificationRequired() {
    return this.urgency === 'High';
  }

  open(software: Software) {
    this.selected.set(software);
    this.urgency = 'Medium';
    this.justification = '';
  }

  openAdd() {
    this.newSoftware = this.emptySoftware();
    this.adding.set(true);
  }

  submitRequest() {
    const software = this.selected();
    if (!software) return;

    this.saving.set(true);
    this.api
      .createRequest({ softwareId: software.softwareId, urgency: this.urgency, justification: this.justification.trim() || null })
      .subscribe({
        next: ({ id }) => this.done(`Pedido n.º ${id} de ${software.name} enviado. Acompanhe-o em "Os meus pedidos".`),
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
          this.done(`${created.name} adicionado ao catálogo.`);
          this.software.reload();
        },
        error: (error: HttpErrorResponse) => this.failed(error),
      });
  }

  private done(message: string) {
    this.notify.success(message);
    this.selected.set(null);
    this.adding.set(false);
    this.saving.set(false);
  }

  private failed(error: HttpErrorResponse) {
    this.notify.error(apiError(error));
    this.saving.set(false);
  }

  private emptySoftware(): NewSoftware {
    return { name: '', version: '', category: '', company: '' };
  }
}
