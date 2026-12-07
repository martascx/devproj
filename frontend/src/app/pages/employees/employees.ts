import { httpResource } from '@angular/common/http';
import { Component, computed, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { environment } from '../../../environments/environment';
import { Employee, roleLabels } from '../../core/models';
import { exportCsv } from '../../shared/csv';
import { Icon } from '../../shared/icon';
import { Pager, Search, Skeleton, SortHeader, tableState } from '../../shared/table';

@Component({
  selector: 'app-employees',
  imports: [FormsModule, Icon, Pager, Search, Skeleton, SortHeader],
  templateUrl: './employees.html',
})
export class Employees {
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
