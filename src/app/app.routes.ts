import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full',
  },

  {
    path: 'login',
    loadComponent: () => import('./pages/login/login.page').then( m => m.LoginPage)
  },
  {
    path: 'register',
    loadComponent: () => import('./pages/register/register.page').then( m => m.RegisterPage)
  },
  {
    path: 'tutoriales',
    loadComponent: () => import('./pages/tutoriales/tutoriales.page').then( m => m.TutorialesPage),
    canActivate: [() => import('./guards/auth.guard').then(m => m.AuthGuard)]
  },
  {
    path: 'mis-tutoriales',
    loadComponent: () => import('./pages/mis-tutoriales/mis-tutoriales.page').then( m => m.MisTutorialesPage),
    canActivate: [() => import('./guards/auth.guard').then(m => m.AuthGuard)]
  },
  {
    path: 'crear-tutorial',
    loadComponent: () => import('./pages/crear-tutorial/crear-tutorial.page').then( m => m.CrearTutorialPage),
    canActivate: [() => import('./guards/auth.guard').then(m => m.AuthGuard)]
  },
  {
    path: 'mi-cuenta',
    loadComponent: () => import('./pages/mi-cuenta/mi-cuenta.page').then( m => m.MiCuentaPage),
    canActivate: [() => import('./guards/auth.guard').then(m => m.AuthGuard)]
  },
  {
    path: 'admin',
    loadComponent: () => import('./pages/admin/admin.page').then( m => m.AdminPage)
  },
  {
    path: 'ver-tutorial/:id',
    loadComponent: () => import('./pages/ver-tutorial/ver-tutorial.page').then( m => m.VerTutorialPage),
    canActivate: [() => import('./guards/auth.guard').then(m => m.AuthGuard)]
  }
];
