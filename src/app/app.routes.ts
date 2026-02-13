// src/app/app.routes.ts

import { Routes } from '@angular/router';
import { LoginComponent } from './components/login/login.component';
import { RegisterComponent } from './components/register/register.component';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { authGuard, publicGuard } from './guards/auth.guard';

export const routes: Routes = [
  // Ruta por defecto
  {
    path: '',
    redirectTo: '/login',
    pathMatch: 'full'
  },
  
  // Rutas públicas (solo para usuarios no autenticados)
  {
    path: 'login',
    component: LoginComponent,
    canActivate: [publicGuard],
    title: 'Iniciar Sesión'
  },
  {
    path: 'register',
    component: RegisterComponent,
    canActivate: [publicGuard],
    title: 'Registro'
  },
  
  // Rutas protegidas (requieren autenticación)
  {
    path: 'dashboard',
    component: DashboardComponent,
    canActivate: [authGuard],
    title: 'Dashboard'
  },
  
  // Ruta 404
  {
    path: '**',
    redirectTo: '/login'
  }
];
