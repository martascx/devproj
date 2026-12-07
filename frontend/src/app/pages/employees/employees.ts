import { httpResource } from '@angular/common/http';
import { Component } from '@angular/core';
import { environment } from '../../../environments/environment';
import { Employee, roleLabels } from '../../core/models';

@Component({
  selector: 'app-employees',
  templateUrl: './employees.html',
})
export class Employees {
  protected readonly roleLabels = roleLabels;
  protected readonly employees = httpResource<Employee[]>(() => `${environment.apiUrl}/admin/employees`, {
    defaultValue: [],
  });
}
