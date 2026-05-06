import { Routes } from '@angular/router';
import { authGuard } from './guards/auth-guard';

export const routes: Routes = [

  {
    path: '',
    redirectTo: 'dashboard',
    pathMatch: 'full',
  },

  {
    path: 'dashboard',
    loadComponent: () =>
      import('./pages/dashboard/dashboard.page')
        .then(m => m.DashboardPage)
  },

  {
    path: 'login',
    loadComponent: () =>
      import('./pages/login/login.page')
        .then(m => m.LoginPage)
  },

  {
    path: 'home',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./home/home.page').then(m => m.HomePage)
  },

  {
    path: 'cart',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./pages/cart/cart.page')
        .then(m => m.CartPage)
  },

  {
    path: 'products',
    loadComponent: () =>
      import('./pages/products/products.page')
        .then(m => m.ProductsPage)
  },

  {
    path: 'checkout',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./pages/checkout/checkout.page')
        .then(m => m.CheckoutPage)
  },

  {
    path: 'order-success',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./pages/order-success/order-success.page')
        .then(m => m.OrderSuccessPage)
  },

  {
    path: 'customer-profile',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./pages/customer-profile/customer-profile.page')
        .then(m => m.CustomerProfilePage)
  },

  {
    path: 'waiting-approval',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./pages/waiting-approval/waiting-approval.page')
        .then(m => m.WaitingApprovalPage)
  },

  {
    path: 'my-orders',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./pages/my-orders/my-orders.page')
        .then(m => m.MyOrdersPage)
  },

  {
    path: 'order-details/:orderNumber',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./pages/order-details/order-details.page')
        .then(m => m.OrderDetailsPage)
  },

  {
    path: 'loader',
    loadComponent: () =>
      import('./shared/loader/loader.page')
        .then(m => m.LoaderComponent)
  },

  {
    path: '**',
    redirectTo: 'dashboard'
  }

];