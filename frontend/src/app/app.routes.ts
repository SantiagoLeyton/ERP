import { Routes } from '@angular/router';
import { adminGuard } from './core/admin.guard';
import { authGuard } from './core/auth.guard';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./pages/login/login.component').then((m) => m.LoginComponent)
  },
  {
    path: 'register',
    loadComponent: () => import('./pages/register/register.component').then((m) => m.RegisterComponent)
  },
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/shell/shell.component').then((m) => m.ShellComponent),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./pages/dashboard/dashboard.component').then((m) => m.DashboardComponent)
      },
      {
        path: 'products',
        loadComponent: () =>
          import('./pages/product-list/product-list.component').then((m) => m.ProductListComponent)
      },
      {
        path: 'products/new',
        canActivate: [adminGuard],
        loadComponent: () =>
          import('./pages/product-create/product-create.component').then((m) => m.ProductCreateComponent)
      },
      {
        path: 'products/:id/stock',
        canActivate: [adminGuard],
        loadComponent: () =>
          import('./pages/product-stock/product-stock.component').then((m) => m.ProductStockComponent)
      },
      {
        path: 'predictions',
        loadComponent: () =>
          import('./pages/predictions/predictions.component').then((m) => m.PredictionsComponent)
      }
    ]
  },
  { path: '**', redirectTo: 'login' }
];
