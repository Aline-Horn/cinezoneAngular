import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { AuthService } from './auth-service';
import { catchError, map, of, tap } from 'rxjs';

export const adminGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  return auth.profile().pipe(
    tap((user) => (auth.user = user)), //s’assurer que le cache est à jour
    map((user) => {
      if (user.role === 'admin') return true;
      router.navigate(['/movies']);
      return false;
    }),
    catchError(() => {
      router.navigate(['/login']);
      return of(false);
    }),
  );
};
