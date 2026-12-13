import { DatePipe } from '@angular/common';
import { httpResource } from '@angular/common/http';
import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { environment } from '../../../environments/environment';
import { Activity, roleLabels } from '../../core/models';
import { exportCsv } from '../../shared/csv';
import { Icon } from '../../shared/icon';
import { Pager, Search, Skeleton, SortHeader, tableState } from '../../shared/table';

export const actionLabels: Record<string, string> = {
  Create: 'Criou',
  Approve: 'Aprovou',
  Reject: 'Rejeitou',
  Assign: 'Atribuiu',
  Revoke: 'Revogou',
  View: 'Consultou',
  Deactivate: 'Desativou',
  Activate: 'Reativou',
};

export const entityLabels: Record<string, string> = {
  Request: 'Pedido',
  License: 'Licença',
  EmployeeLicense: 'Licença atribuída',
  Employee: 'Utilizador',
  Software: 'Software',
};

@Component({
  selector: 'app-activity',
  imports: [DatePipe, FormsModule, Icon, Pager, Search, Skeleton, SortHeader],
  templateUrl: './activity.html',
  styleUrl: './activity.css',
})
export class ActivityPage {
  protected readonly actionLabels = actionLabels;
  protected readonly entityLabels = entityLabels;
  protected readonly entities = Object.entries(entityLabels);
  protected readonly roleLabels = roleLabels;

  // Ícone e cor de cada tipo de ação
  protected visual(action: string) {
    const map: Record<string, { icon: string; tone: string }> = {
      Create: { icon: 'plus', tone: 'info' },
      Approve: { icon: 'check', tone: 'success' },
      Reject: { icon: 'x', tone: 'danger' },
      Assign: { icon: 'assigned', tone: 'success' },
      Revoke: { icon: 'ban', tone: 'danger' },
      Deactivate: { icon: 'userx', tone: 'danger' },
      Activate: { icon: 'usercheck', tone: 'success' },
      View: { icon: 'eye', tone: '' },
    };
    return map[action] ?? { icon: 'activity', tone: '' };
  }

  protected readonly entity = signal('');
  protected readonly activity = httpResource<Activity[]>(
    () => `${environment.apiUrl}/admin/activity${this.entity() ? `?entity=${this.entity()}` : ''}`,
    { defaultValue: [] },
  );
  protected readonly table = tableState(
    () => this.activity.value(),
    (a) => `${a.employeeName} ${a.details}`,
    { sort: 'registryDate', desc: true, pageSize: 15 },
  );

  export() {
    exportCsv('atividade', this.table.all(), [
      ['Data', (a) => new Date(a.registryDate).toLocaleString('pt-PT')],
      ['Utilizador', (a) => a.employeeName],
      ['Papel', (a) => roleLabels[a.employeeRole] ?? a.employeeRole],
      ['Ação', (a) => actionLabels[a.action] ?? a.action],
      ['Sobre', (a) => entityLabels[a.entity] ?? a.entity],
      ['Detalhes', (a) => a.details],
    ]);
  }
}
