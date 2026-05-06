import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private baseUrl = `${environment.apiUrl}/retailer/auth`;

  constructor(private http: HttpClient) {}

  checkUser(payload: { mobile: string }): Promise<any> {
    return firstValueFrom(this.http.post(`${this.baseUrl}/check-user`, payload));
  }

  registerMpin(payload: { mobile: string; mpin: string }): Promise<any> {
    return firstValueFrom(this.http.post(`${this.baseUrl}/register-mpin`, payload));
  }

  loginWithMpin(payload: { mobile: string; mpin: string }): Promise<any> {
    return firstValueFrom(this.http.post(`${this.baseUrl}/login-mpin`, payload));
  }

  logout(accessToken: string): Promise<any> {
    return firstValueFrom(
      this.http.post(
        `${this.baseUrl}/logout`,
        {},
        {
          headers: {
            Authorization: `Bearer ${accessToken}`
          }
        }
      )
    );
  }
}