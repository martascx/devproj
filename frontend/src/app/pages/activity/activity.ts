import { DatePipe } from '@angular/common';
import { httpResource } from '@angular/common/http';
import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { environment } from '../../../environments/environment';
import { Activity, Employee } from '../../core/models';

export const actionLabels: Record<string, string> = {
  Create: 'Criou',
  Approve: 'Aprovou',
  Reject: 'Rejeitou',
  Assign: 'Atribuiu',
  Revoke: 'Revogou',
  View: 'Consultou',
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
  imports: [DatePipe, FormsModule],
  templateUrl: './activity.html',
})
export class ActivityPage {
  protected readonly actionLabels = actionLabels;
  protected readonly entityLabels = entityLabels;

  protected readonly employeeId = signal('');
  protected readonly employees = httpResource<Employee[]>(() => `${environment.apiUrl}/employees`, {
    defaultValue: [],
  });
  protected readonly activity = httpResource<Activity[]>(
    () => `${environment.apiUrl}/activity?take=200${this.employeeId() ? `&employeeId=${this.employeeId()}` : ''}`,
    { defaultValue: [] },
  );
}
