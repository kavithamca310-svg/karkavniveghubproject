import { CanActivateFn,Router } from '@angular/router';
import { inject } from '@angular/core';
import { StorageService } from '../services/storage-service';
export const authGuard: CanActivateFn = async () => {
   const router = inject(Router);
  const storageService = inject(StorageService);

  const token = await storageService.get('accessToken');

  if (token) {
    return true;
  }

  router.navigate(['/dashboard']);
  return false;
};
