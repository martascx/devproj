import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from '../../environments/environment';
import { NewRequest, Software } from './models';

// Chamadas à API (o token é acrescentado pelo interceptor)
@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);
  private readonly url = environment.apiUrl;

  getSoftware() {
    return this.http.get<Software[]>(`${this.url}/software`);
  }

  createRequest(request: NewRequest) {
    return this.http.post<{ id: number }>(`${this.url}/requests`, request);
  }
}
