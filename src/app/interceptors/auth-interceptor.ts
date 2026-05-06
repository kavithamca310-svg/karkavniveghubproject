import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { catchError, switchMap, throwError } from 'rxjs';
import { environment } from 'src/environments/environment.prod';
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);
  const http = inject(HttpClient);

  const accessToken = localStorage.getItem('accessToken');
  const refreshToken = localStorage.getItem('refreshToken');
  // ✅ Don't attach token / don't refresh for auth endpoints
 const isAuthCall =
  req.url.includes('/retailer/auth/check-user') ||
  req.url.includes('/retailer/auth/register-mpin') ||
  req.url.includes('/retailer/auth/login-mpin') ||
  req.url.includes('/retailer/auth/refresh');

     // Public product APIs should work before login
  const isPublicCall =
    req.url.includes('/api/products');

  // attach access token to all non-auth calls

  const shouldAttachToken = !isAuthCall && !isPublicCall && !!accessToken;

  const authReq = shouldAttachToken
    ? req.clone({ setHeaders: { Authorization: `Bearer ${accessToken}` } })
    : req;

  return next(authReq).pipe(
    catchError((error: HttpErrorResponse) => {
      // ✅ if not 401, just throw
      if (error.status !== 401) {
        return throwError(() => error);
      }
 if (isAuthCall || isPublicCall) {
  //console.log("returing because auth and public call"+ isAuthCall+" : "+isPublicCall);
        return throwError(() => error);
      }
      // ✅ If the 401 happened on refresh endpoint, force logout (avoid infinite loop)
      if (req.url.includes('/retailer/auth/refresh')) {
       clearAuthAndRedirect(router);
        return throwError(() => error);
      }

      // if no refresh token, logout
      if (!refreshToken) {
         clearAuthAndRedirect(router);
        return throwError(() => error);
      }

      // ✅ Call refresh API
      return http.post<any>(`${environment.apiUrl}/retailer/auth/refresh`, { refreshToken }).pipe(
        switchMap((res) => {
          const newAccessToken = res?.accessToken;

          if (!newAccessToken) {
            clearAuthAndRedirect(router);
              return throwError(() => error);
          }

          // save new access token
          localStorage.setItem('accessToken', newAccessToken);

          // retry original request with new token
          const retryReq = req.clone({
            setHeaders: { Authorization: `Bearer ${newAccessToken}` }
          });

          return next(retryReq);
        }),
        catchError((refreshErr) => {
          // refresh failed -> logout
          console.log("the refresh token exception from backend so redirect to login:"+refreshToken)
          localStorage.clear();
          router.navigate(['/login']);
          return throwError(() => refreshErr);
        })
      );
    })
  );
};
function clearAuthAndRedirect(router: Router): void {
  localStorage.removeItem('accessToken');
  localStorage.removeItem('refreshToken');
  localStorage.removeItem('loggedIn');
  localStorage.removeItem('profileStatus');
  localStorage.removeItem('role');
  localStorage.removeItem('mobileNo');
  localStorage.removeItem('customerName');
  localStorage.removeItem('shopName');

  router.navigate(['/login']);
}