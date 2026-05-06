import { inject } from '@angular/core';
import { CanActivateFn, Router, UrlTree } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { AuthService } from './auth.service';

export const adminGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  const allowOrRedirect = (): boolean | UrlTree => {
    if (auth.isAdmin()) {
      return true;
    }
    return router.parseUrl('/dashboard');
  };

  if (!auth.isLoggedIn()) {
    return router.parseUrl('/login');
  }
  if (auth.roles().length > 0) {
    return allowOrRedirect();
  }
  return auth.loadMe().pipe(
    map(() => allowOrRedirect()),
    catchError(() => of(router.parseUrl('/login')))
  );
};
