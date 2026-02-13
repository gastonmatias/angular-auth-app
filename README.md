# Angular Authentication App

Sistema auth con Angular 17 usando standalone components, formularios reactivos, RxJS, guards, e interceptores HTTP.

## 🚀 Características Implementadas

### ✅ Formularios Reactivos
- Validaciones en tiempo real
- Mensajes de error personalizados
- Validador personalizado para confirmar contraseña
- Campos requeridos, formato de email, longitud de contraseña

### ✅ Autenticación JWT
- Login y registro de usuarios
- Almacenamiento de token en localStorage
- Manejo automático de token expirado

### ✅ Interceptor HTTP
- Adjunta automáticamente el token en el header `Authorization: Bearer <token>`
- Maneja errores globales (401, 403, 0)
- Redirige al login cuando el token expira o es inválido

### ✅ Guards de Ruta
- **authGuard**: Protege rutas que requieren autenticación
- **publicGuard**: Protege rutas públicas (login/register) de usuarios ya autenticados

### ✅ Manejo de Estado con RxJS
- `BehaviorSubject` para estado de autenticación
- Observables para user, isAuthenticated, loading
- Actualizaciones reactivas en toda la aplicación

### ✅ UX/UI
- Mensajes de error claros y amigables
- Indicadores de carga
- Diseño responsive
- Animaciones suaves

## 📦 Instalación

1. **Instalar Node.js** (versión 18 o superior recomendada)

2. **Instalar dependencias:**
```bash
pnpm install
```

## 🏃 Ejecución

### Modo Desarrollo
```bash
pnpm start
# o
ng serve
```

La aplicación estará disponible en: `http://localhost:4200`

### Build de Producción
```bash
pnpm run build
```

Los archivos compilados estarán en `dist/auth-app/`

## 📁 Estructura del Proyecto

```
frontend/
├── src/
│   ├── app/
│   │   ├── components/
│   │   │   ├── login/              # Componente de login
│   │   │   ├── register/           # Componente de registro
│   │   │   └── dashboard/          # Dashboard protegido
│   │   ├── services/
│   │   │   └── auth.service.ts     # Servicio de autenticación con RxJS
│   │   ├── interceptors/
│   │   │   └── auth.interceptor.ts # Interceptor HTTP funcional
│   │   ├── guards/
│   │   │   └── auth.guard.ts       # Guards de rutas
│   │   ├── models/
│   │   │   └── user.model.ts       # Interfaces TypeScript
│   │   ├── app.config.ts           # Configuración de la app
│   │   ├── app.routes.ts           # Configuración de rutas
│   │   └── app.component.ts        # Componente raíz
│   ├── styles.css                  # Estilos globales
│   ├── index.html                  # HTML principal
│   └── main.ts                     # Punto de entrada
├── angular.json                    # Configuración de Angular CLI
├── package.json                    # Dependencias
└── tsconfig.json                   # Configuración de TypeScript
```


## 🔧 Configuración

### API URL
Para cambiar la URL del backend, edita `auth.service.ts`:
```typescript
private readonly API_URL = 'http://localhost:8000';
```

### Token Storage
El token se guarda en localStorage con la key `auth_token`.

### CORS
Asegúrate de que el backend tenga configurado CORS para `http://localhost:4200`.

### Implementaciones de Seguridad:
- Contraseñas nunca se almacenan en frontend
- Token JWT con expiración
- Validaciones en frontend y backend
- HTTPS recomendado en producción
- HttpOnly cookies recomendado en producción (alternativa a localStorage)
