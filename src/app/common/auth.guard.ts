import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth-service';
import { inject } from '@angular/core';
import { catchError, map, of } from 'rxjs';

export const authGuard: CanActivateFn = () => {
  //authGuard : consulte le backend et autorise uniquement l'accès aux routes protégées si profile() indique que l´user est connecté.
  const auth = inject(AuthService);
  const router = inject(Router);

  // On interroge le backend via le service
  return auth.profile().pipe(
    // retourne un observable qui contient true
    map(() => true), // si connecté, on laisse passer
    catchError(() => {
      router.navigate(['/login']); // si pas connecté, on redirige
      // retourne un observable qui contient false
      return of(false); // et on bloque l'accès
    }),
  );
};
