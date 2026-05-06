import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { environment } from 'src/environments/environment';
import { Observable } from 'rxjs';
@Injectable({
  providedIn: 'root',
})
export class CustomerService {
  private baseUrl = ` ${environment.apiUrl}`;

  constructor(private http: HttpClient) {}

  createProfile(data: any) {
    return this.http.post(`${this.baseUrl}/customer/create-profile`, data);
  }
  getCustomerByMobile(mobile: string): Observable<any> {
    return this.http.get(`${this.baseUrl}/mobile/${mobile}`);
  }
}
