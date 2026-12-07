import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from '../../environments/environment';
import { NewRequest, Software } from './models';

// Chamadas à API que alteram dados ou não são listas (o token é acrescentado pelo interceptor)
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

  approveRequest(id: number, justification: string | null) {
    return this.http.post<{ id: number }>(`${this.url}/requests/${id}/approve`, { justification });
  }

  rejectRequest(id: number, justification: string) {
    return this.http.post<{ id: number }>(`${this.url}/requests/${id}/reject`, { justification });
  }

  revokeLicense(id: number) {
    return this.http.post<{ id: number }>(`${this.url}/licenses/${id}/revoke`, {});
  }
}
