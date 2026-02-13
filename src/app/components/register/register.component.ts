// src/app/components/register/register.component.ts

import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.css']
})
export class RegisterComponent implements OnInit {
  registerForm!: FormGroup;
  errorMessage: string = '';
  successMessage: string = '';
  isLoading: boolean = false;
  
  //! para validar email qe ya existe
  emailAlreadyExists: boolean = false;
  serverError: boolean = false;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.initForm();
    
    // Limpiar error de email duplicado cuando cambie
    this.registerForm.get('email')?.valueChanges.subscribe(() => {
      this.emailAlreadyExists = false;
      this.clearMessages();
    });
    
    // ⭐ AGREGAR: Validar contraseñas en tiempo real
    this.registerForm.get('confirmPassword')?.valueChanges.subscribe(() => {
      // Re-validar el formulario cuando cambie confirmPassword
      this.registerForm.updateValueAndValidity();
    });
    
    this.registerForm.get('password')?.valueChanges.subscribe(() => {
      // Re-validar confirmPassword cuando cambie password
      if (this.registerForm.get('confirmPassword')?.touched) {
        this.registerForm.get('confirmPassword')?.updateValueAndValidity();
      }
    });
  }
  /**
   * Inicializa el formulario con validaciones
   */
  private initForm(): void {
    this.registerForm = this.fb.group({
      email: ['', [
        Validators.required,
        Validators.email
      ]],
      password: ['', [
        Validators.required,
        Validators.minLength(6),
        Validators.maxLength(100)
      ]],
      confirmPassword: ['', [Validators.required]],
      fullName: ['']
    }, {
      validators: this.passwordMatchValidator
    });
  }

  /**
   * Validador personalizado para verificar que las contraseñas coincidan
   */
  private passwordMatchValidator(group: FormGroup): { [key: string]: boolean } | null {
    const password = group.get('password')?.value;
    const confirmPassword = group.get('confirmPassword')?.value;
    
    return password === confirmPassword ? null : { passwordMismatch: true };
  }

  /**
   * Obtiene los errores de un campo
   */
 getFieldError(fieldName: string): string {
  const field = this.registerForm.get(fieldName);
  
  if (field?.hasError('required') && field.touched) {
    return 'Este campo es requerido';
  }
  
  if (fieldName === 'email' && field?.hasError('email') && field.touched) {
    return 'Ingresa un email válido';
  }
  
  if (fieldName === 'password' && field?.touched) {
    if (field.hasError('minlength')) {
      return 'La contraseña debe tener al menos 6 caracteres';
    }
    if (field.hasError('maxlength')) {
      return 'La contraseña no puede tener más de 72 caracteres';
    }
  }
  
  // ⭐ ESTO ES LO IMPORTANTE PARA CONTRASEÑAS NO COINCIDENTES
  if (fieldName === 'confirmPassword') {
    if (field?.hasError('required') && field.touched) {
      return 'Debes confirmar tu contraseña';
    }
    if (this.registerForm.hasError('passwordMismatch') && field!.touched) {
      return 'Las contraseñas no coinciden';
    }
  }
  
  return '';
}

  /**
   * Verifica si un campo tiene errores y ha sido tocado
   */
  hasError(fieldName: string): boolean {
    const field = this.registerForm.get(fieldName);
    return !!(field?.invalid && field?.touched);
  }

  /**
   * Maneja el envío del formulario
   */
  onSubmit(): void {
    // Marcar todos los campos como tocados para mostrar errores
    this.registerForm.markAllAsTouched();
    
    if (this.registerForm.invalid) {
      return;
    }
    
    this.isLoading = true;
    this.errorMessage = '';
    this.successMessage = '';
    
    const { email, password, fullName } = this.registerForm.value;
    
    this.authService.register({ email, password, full_name: fullName }).subscribe({
      next: () => {
        this.successMessage = '¡Registro exitoso! Redirigiendo al login...';
        setTimeout(() => {
          this.router.navigate(['/login']);
        }, 2000);
      },
      error: (error) => {
        this.isLoading = false;
        if (error.status === 409) {
          this.emailAlreadyExists = true;
          this.errorMessage = 'Este email ya está registrado. ¿Quieres iniciar sesión?';
          this.registerForm.get('email')?.markAsTouched();
        }

        this.errorMessage = error.message || 'Error al registrar usuario';
      },
      complete: () => {
        this.isLoading = false;
      }
    });
  }

  /**
   * Verifica si las contraseñas coinciden
   */
  passwordsMatch(): boolean {
    const password = this.registerForm.get('password')?.value;
    const confirmPassword = this.registerForm.get('confirmPassword')?.value;
    
    // Solo retornar true si ambas tienen valor y coinciden
    if (!password || !confirmPassword) {
      return false;
    }
    
    return password === confirmPassword;
  }

  /**
   * Limpia los mensajes de error/éxito
   */
  clearMessages(): void {
    this.errorMessage = '';
    this.successMessage = '';
  }
}
