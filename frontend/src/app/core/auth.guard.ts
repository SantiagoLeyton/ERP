import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { AuthService } from './auth.service';

export const authGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  if (!auth.isLoggedIn()) {
    return router.parseUrl('/login');
  }
  if (auth.roles().length > 0) {
    return true;
  }
  return auth.loadMe().pipe(
    map(() => true),
    catchError(() => of(router.parseUrl('/login')))
  );
};
