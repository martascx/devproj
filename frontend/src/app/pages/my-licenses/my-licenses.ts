import { DatePipe } from '@angular/common';
import { httpResource } from '@angular/common/http';
import { Component, signal } from '@angular/core';
import { environment } from '../../../environments/environment';
import { MyLicense } from '../../core/models';

@Component({
  selector: 'app-my-licenses',
  imports: [DatePipe],
  templateUrl: './my-licenses.html',
})
export class MyLicenses {
  protected readonly licenses = httpResource<MyLicense[]>(() => `${environment.apiUrl}/licenses/mine`, {
    defaultValue: [],
  });
  protected readonly copied = signal<number | null>(null);

  copy(license: MyLicense) {
    if (!license.productKey) return;
    navigator.clipboard.writeText(license.productKey).then(() => this.copied.set(license.employeeLicenseId));
  }
}
