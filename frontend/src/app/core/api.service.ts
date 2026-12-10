import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from '../../environments/environment';
import { NewLicenseBatch, NewRequest, NewSoftware, Software } from './models';

// Chamadas à API que alteram dados ou não são listas (o token é acrescentado pelo interceptor)
@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);
  private readonly url = environment.apiUrl;

  createRequest(request: NewRequest) {
    return this.http.post<{ id: number }>(`${this.url}/requests`, request);
  }

  approveRequest(id: number, justification: string | null) {
    return this.http.put<{ id: number }>(`${this.url}/requests/${id}/approve`, { justification });
  }

  rejectRequest(id: number, justification: string) {
    return this.http.put<{ id: number }>(`${this.url}/requests/${id}/reject`, { justification });
  }

  revokeLicense(id: number) {
    return this.http.put<{ id: number }>(`${this.url}/licenses/assigned/${id}/revoke`, {});
  }

  setEmployeeActive(id: number, active: boolean) {
    return this.http.put<{ id: number }>(`${this.url}/admin/employees/${id}/${active ? 'activate' : 'deactivate'}`, {});
  }

  createSoftware(software: NewSoftware) {
    return this.http.post<Software>(`${this.url}/software`, software);
  }

  createLicenseBatch(batch: NewLicenseBatch) {
    return this.http.post<{ id: number }>(`${this.url}/licenses`, batch);
  }
}
