import { DatePipe } from '@angular/common';
import { httpResource } from '@angular/common/http';
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { environment } from '../../../environments/environment';
import { RequestItem } from '../../core/models';
import { StatusBadge, UrgencyBadge } from '../../shared/badges';

@Component({
  selector: 'app-my-requests',
  imports: [DatePipe, RouterLink, StatusBadge, UrgencyBadge],
  templateUrl: './my-requests.html',
})
export class MyRequests {
  protected readonly requests = httpResource<RequestItem[]>(() => `${environment.apiUrl}/requests/mine`, {
    defaultValue: [],
  });
}
