import { Loaderservice } from '../services/loaderservice';
import { inject } from '@angular/core';
import { HttpInterceptorFn } from '@angular/common/http';
import { finalize } from 'rxjs/operators';
let activeRequests = 0; 
export const loaderInterceptor: HttpInterceptorFn = (req, next) => {
  const loader = inject(Loaderservice);

  // ✅ Optional: skip loader for some calls
  // if (req.url.includes('/validateStock')) return next(req);

  // ✅ Optional: skip using header
  // if (req.headers.get('X-Skip-Loader') === 'true') return next(req);

  if (activeRequests === 0) loader.show('Loading...');
  activeRequests++;

  return next(req).pipe(
    finalize(() => {
      activeRequests--;
      if (activeRequests <= 0) {
        activeRequests = 0;
        loader.hide();
      }
    })
  );
};
