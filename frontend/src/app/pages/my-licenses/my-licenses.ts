import { DatePipe } from '@angular/common';
import { httpResource } from '@angular/common/http';
import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { environment } from '../../../environments/environment';
import { daysUntil } from '../../core/dates';
import { MyLicense } from '../../core/models';
import { NotifyService } from '../../shared/notify';
import { Skeleton } from '../../shared/table';

@Component({
  selector: 'app-my-licenses',
  imports: [DatePipe, RouterLink, Skeleton],
  templateUrl: './my-licenses.html',
  styleUrl: './my-licenses.css',
})
export class MyLicenses {
  private readonly notify = inject(NotifyService);
  protected readonly licenses = httpResource<MyLicense[]>(() => `${environment.apiUrl}/licenses/my`, {
    defaultValue: [],
  });

  // Dias até expirar (null = sem validade)
  daysLeft(license: MyLicense) {
    return license.expirationDate ? daysUntil(license.expirationDate) : null;
  }

  copy(license: MyLicense) {
    if (!license.productKey) return;
    navigator.clipboard
      .writeText(license.productKey)
      .then(() => this.notify.success(`Chave de ${license.softwareName} copiada.`));
  }
}
