// src/app/services/auth.service.ts

import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { BehaviorSubject, Observable, throwError } from 'rxjs';
import { tap, catchError, map } from 'rxjs/operators';
import { Router } from '@angular/router';
import { 
  User, 
  UserRegister, 
  UserLogin, 
  AuthToken, 
  AuthState 
} from '../models/user.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly API_URL = 'http://localhost:8000';
  private readonly TOKEN_KEY = 'auth_token';
  
  // Estado reactivo de autenticación
  private authStateSubject = new BehaviorSubject<AuthState>({
    user: null,
    token: this.getStoredToken(),
    isAuthenticated: !!this.getStoredToken(),
    loading: false
  });
  
  // Observable público del estado
  public authState$: Observable<AuthState> = this.authStateSubject.asObservable();
  
  // Observables individuales para facilitar el acceso
  public user$: Observable<User | null> = this.authState$.pipe(
    map(state => state.user)
  );
  
  public isAuthenticated$: Observable<boolean> = this.authState$.pipe(
    map(state => state.isAuthenticated)
  );
  
  public loading$: Observable<boolean> = this.authState$.pipe(
    map(state => state.loading)
  );

  constructor(
    private http: HttpClient,
    private router: Router
  ) {
    // Si hay un token guardado, cargar el usuario
    if (this.getStoredToken()) {
      this.loadCurrentUser();
    }
  }

  /**
   * Registra un nuevo usuario
   */
  register(userData: UserRegister): Observable<User> {
    this.setLoading(true);
    
    return this.http.post<User>(`${this.API_URL}/register`, userData).pipe(
      tap(() => {
        this.setLoading(false);
      }),
      catchError((error) => {
        this.setLoading(false);
        return this.handleError(error);
      })
    );
  }

  /**
   * Inicia sesión
   */
  login(credentials: UserLogin): Observable<AuthToken> {
    this.setLoading(true);
    
    return this.http.post<AuthToken>(`${this.API_URL}/login`, credentials).pipe(
      tap((response: AuthToken) => {
        // Guardar token
        this.setToken(response.access_token);
        
        // Cargar información del usuario
        this.loadCurrentUser();
      }),
      catchError((error) => {
        this.setLoading(false);
        return this.handleError(error);
      })
    );
  }

  /**
   * Cierra sesión
   */
  logout(): void {
    localStorage.removeItem(this.TOKEN_KEY);
    
    this.authStateSubject.next({
      user: null,
      token: null,
      isAuthenticated: false,
      loading: false
    });
    
    this.router.navigate(['/login']);
  }

  /**
   * Obtiene el usuario actual desde el servidor
   */
  getCurrentUser(): Observable<User> {
    return this.http.get<User>(`${this.API_URL}/me`).pipe(
      tap((user: User) => {
        this.updateAuthState({ user, isAuthenticated: true });
      }),
      catchError((error) => {
        // Si el token es inválido, cerrar sesión
        if (error.status === 401) {
          this.logout();
        }
        return this.handleError(error);
      })
    );
  }

  /**
   * Carga el usuario actual
   */
  private loadCurrentUser(): void {
    this.getCurrentUser().subscribe({
      next: () => {
        this.setLoading(false);
      },
      error: () => {
        this.setLoading(false);
      }
    });
  }

  /**
   * Obtiene el token del localStorage
   */
  getToken(): string | null {
    return this.authStateSubject.value.token;
  }

  /**
   * Obtiene el token guardado en localStorage
   */
  private getStoredToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  /**
   * Guarda el token
   */
  private setToken(token: string): void {
    localStorage.setItem(this.TOKEN_KEY, token);
    this.updateAuthState({ token, isAuthenticated: true });
  }

  /**
   * Actualiza el estado de carga
   */
  private setLoading(loading: boolean): void {
    this.updateAuthState({ loading });
  }

  /**
   * Actualiza el estado de autenticación
   */
  private updateAuthState(partialState: Partial<AuthState>): void {
    const currentState = this.authStateSubject.value;
    this.authStateSubject.next({
      ...currentState,
      ...partialState
    });
  }

  /**
   * Maneja errores HTTP
   */
  private handleError(error: HttpErrorResponse): Observable<never> {
    let errorMessage = 'Ocurrió un error inesperado';
    
    if (error.error instanceof ErrorEvent) {
      // Error del lado del cliente
      errorMessage = `Error: ${error.error.message}`;
    } else {
      // Error del lado del servidor
      if (error.status === 0) {
        errorMessage = 'No se pudo conectar con el servidor. Verifica que el backend esté activo.';
      } else if (error.error?.detail) {
        errorMessage = error.error.detail;
      } else {
        errorMessage = `Error ${error.status}: ${error.message}`;
      }
    }
    
    return throwError(() => new Error(errorMessage));
  }

  /**
   * Verifica si el usuario está autenticado (síncrono)
   */
  isAuthenticated(): boolean {
    return this.authStateSubject.value.isAuthenticated;
  }
}
