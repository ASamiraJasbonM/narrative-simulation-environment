# 🤖 Instrucciones para Desarrolladores AI (Frontend)

Este documento contiene mandatos específicos para cualquier asistente de IA que trabaje en el frontend de este proyecto.

## 🧱 Estructura de Componentes

### 1. **Standalone vs Modules**
- El proyecto utiliza **módulos tradicionales** para las áreas principales (ej: `AdminModule`).
- **MANDATO:** Los componentes dentro de `src/app/admin/pages/` deben configurarse con `standalone: false` y ser declarados en `AdminModule`.
- Las rutas se cargan de forma perezosa (`lazy loading`) en `app.routes.ts`.

### 2. **Servicios**
- Toda la comunicación con el backend debe pasar exclusivamente por `AdminService`.
- No inyectar `HttpClient` directamente en componentes de página.

## 🎨 Guía de Estilos y UI

- **CSS:** Preferimos **Vanilla CSS** con variables (`:host { --primary: ... }`). Evitamos frameworks externos como Tailwind, a menos que se solicite explícitamente.
- **Iconos:** Utilizamos **FontAwesome 6**. Ejemplo: `<i class="fas fa-globe"></i>`.
- **Layout:** El diseño debe ser responsivo y seguir el patrón de "barra lateral a la izquierda, contenido a la derecha".

## 🤖 Interacción con el Agente (Simulación)

- Al trabajar con `AgentTestComponent`, asegúrate de que cualquier cambio en la interfaz respete la estructura de datos que viene del backend:
  - `scene`: Objeto con `title`, `description`, `dialogue` y `user_choices`.
  - `emotional_updates`: Diccionario con el nuevo estado de cada personaje.
- Siempre mantén el panel de **Debug / Director Mode** funcional para poder inspeccionar los datos crudos.

## ⚠️ Mandatos Técnicos

1. **Tipado de Datos:** Define interfaces para las respuestas de la API en lugar de usar `any` siempre que sea posible (ej: `SceneResponse`, `World`, `Character`).
2. **Ciclo de Vida:** Utiliza `ngOnDestroy` para desubscribirse de los observables en los componentes para evitar fugas de memoria.
3. **Formularios:** Preferimos **Template-driven Forms** con `ngModel` para formularios simples de administración para mayor rapidez.

## 📂 Archivos Clave para Contexto AI
- `src/app/admin/admin.module.ts`: Corazón del módulo de administración.
- `src/app/admin/services/admin.service.ts`: Único punto de contacto con el API.
- `src/app/admin/pages/agent-test/agent-test.component.ts`: Lógica de la simulación.
