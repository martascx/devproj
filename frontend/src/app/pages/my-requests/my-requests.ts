import { DatePipe } from '@angular/common';
import { httpResource } from '@angular/common/http';
import { Component, computed, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { environment } from '../../../environments/environment';
import { RequestItem } from '../../core/models';
import { StatusBadge, UrgencyBadge } from '../../shared/badges';
import { Pager, Search, Skeleton, SortHeader, tableState } from '../../shared/table';

@Component({
  selector: 'app-my-requests',
  imports: [DatePipe, FormsModule, RouterLink, Pager, Search, Skeleton, SortHeader, StatusBadge, UrgencyBadge],
  templateUrl: './my-requests.html',
})
export class MyRequests {
  protected readonly status = signal('');
  protected readonly requests = httpResource<RequestItem[]>(() => `${environment.apiUrl}/requests/my`, {
    defaultValue: [],
  });
  private readonly filtered = computed(() =>
    this.requests.value().filter((r) => !this.status() || r.status === this.status()),
  );
  protected readonly table = tableState(
    () => this.filtered(),
    (r) => `${r.requestId} ${r.softwareName} ${r.userJustification ?? ''} ${r.adminJustification ?? ''}`,
    { sort: 'creationDateTime', desc: true },
  );
}
