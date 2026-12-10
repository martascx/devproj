import { HttpErrorResponse, httpResource } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { environment } from '../../../environments/environment';
import { apiError } from '../../core/api-error';
import { ApiService } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import { Employee, roleLabels } from '../../core/models';
import { exportCsv } from '../../shared/csv';
import { Icon } from '../../shared/icon';
import { Modal } from '../../shared/modal';
import { NotifyService } from '../../shared/notify';
import { Pager, Search, Skeleton, SortHeader, tableState } from '../../shared/table';

@Component({
  selector: 'app-employees',
  imports: [FormsModule, Icon, Modal, Pager, Search, Skeleton, SortHeader],
  templateUrl: './employees.html',
  styleUrl: './employees.css',
})
export class Employees {
  private readonly api = inject(ApiService);
  private readonly notify = inject(NotifyService);
  protected readonly auth = inject(AuthService);
  protected readonly roleLabels = roleLabels;
  protected readonly roles = Object.entries(roleLabels);
  protected readonly role = signal('');
  protected readonly employees = httpResource<Employee[]>(() => `${environment.apiUrl}/admin/employees`, {
    defaultValue: [],
  });
  private readonly filtered = computed(() =>
    this.employees.value().filter((e) => !this.role() || e.role === this.role()),
  );
  protected readonly table = tableState(
    () => this.filtered(),
    (e) => `${e.name} ${e.email} ${e.department}`,
    { sort: 'name' },
  );

  protected readonly target = signal<Employee | null>(null);
  protected readonly saving = signal(false);

  // Desativa ou reativa o colaborador escolhido (a API revoga licenças e rejeita pedidos em aberto)
  toggle() {
    const employee = this.target();
    if (!employee) return;

    const activate = !employee.isActive;
    this.saving.set(true);
    this.api.setEmployeeActive(employee.employeeId, activate).subscribe({
      next: () => {
        this.notify.success(`${employee.name} ${activate ? 'reativado' : 'desativado'}.`);
        this.target.set(null);
        this.saving.set(false);
        this.employees.reload();
      },
      error: (error: HttpErrorResponse) => {
        this.notify.error(apiError(error));
        this.saving.set(false);
      },
    });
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

  export() {
    exportCsv('utilizadores', this.table.all(), [
      ['Nome', (e) => e.name],
      ['Email', (e) => e.email],
      ['Papel', (e) => roleLabels[e.role]],
      ['Departamento', (e) => e.department],
      ['Estado', (e) => (e.isActive ? 'Ativo' : 'Inativo')],
    ]);
  }
}
