# 🤖 Guía Técnica del Frontend (Contexto para Gemini CLI)

Este documento es la referencia para la arquitectura, modelos y lógica del frontend basado en Angular.

---

## 📂 Estructura de la Aplicación
- `src/app/admin/`: Módulo principal de administración.
  - `pages/`: Componentes de vista (Worlds, Characters, Agent Test).
  - `services/`: Lógica de comunicación con el backend (Django).
  - `models/`: Interfaces TypeScript para asegurar la integridad de los datos.
- `src/app/app.routes.ts`: Configuración de enrutamiento principal con carga perezosa (*lazy loading*).

---

## 🏗️ Modelos de Datos (Interfaces)

### 🌍 Mundo (`World`)
Define la estructura de un universo narrativo:
- `emotional_physics`: Diccionario con multiplicadores de emociones, tasa de decaimiento y umbrales.
- `narrative_rules`: Reglas de ritmo (*pacing*), giros permitidos y elementos prohibidos.
- `visual_style`: Estilo de arte, paleta de colores e indicaciones técnicas para la IA visual.

### 👥 Personaje (`Character`)
Perfil detallado del habitante del mundo:
- `profile`: Rol, arquetipo, miedos, deseos y secretos.
- `personality`: Puntuaciones Big Five (0-1).
- `current_emotional_state`: Vector de 7 emociones (0-100).
- `appearance`: Descripción física y atributos visuales.
- `narrative_abilities`: Mapa de capacidades dinámicas.

---

## 🧠 Servicios y Funciones Clave

### `WorldBuilderService`
Gestiona el ciclo de vida de las entidades en el backend:
- `getWorlds()` / `createWorld()` / `updateWorld()`: CRUD de universos.
- `getWorldCharacters()` / `createCharacter()`: Gestión de personajes vinculados.
- `getWorldLocations()`: Obtención de escenarios del mundo.

### `AdminService`
Encargado de la interacción con el motor de IA y el estado global:
- `startStory(worldId)`: Inicia la simulación narrativa.
- `generateScene(worldId, decision)`: Envía la acción del usuario a Gemini.
- `getTimeline(worldId)`: Recupera el historial completo de eventos.

---

## 🎨 Componentes Principales

- **`AgentTestComponent`**: Interfaz de simulación. Muestra diálogos, descripciones generadas por IA y visualiza el impacto emocional en tiempo real mediante barras de progreso dinámicas.
- **`WorldDetailComponent`**: Formulario reactivo masivo organizado por pestañas. Incluye lógicas para:
  - Generación de gradientes visuales según la atmósfera.
  - Gestión dinámica de etiquetas (*tags*) para miedos y secretos.
  - Previsualización interactiva de multiplicadores emocionales.
- **`CharactersListComponent`**: Vista de cuadrícula con filtros por rol y búsqueda inteligente.

---

## 💻 Comandos de Desarrollo

```powershell
# Instalar dependencias
npm install

# Ejecutar servidor de desarrollo (Localhost:4200)
npm start

# Generar bundle de producción
npm run build
```

---

## ⚠️ Reglas de Desarrollo Frontend
1. **No Standalone**: Todos los componentes dentro de `admin/` deben ser declarados en `AdminModule` y tener `standalone: false`.
2. **URLs**: Las rutas de detalle siempre siguen el patrón `/entidad/:id/accion` para coincidir con la lógica de Django REST Framework.
3. **Validación**: Antes de guardar (especialmente personajes), verifica siempre la captura de `worldId` desde `route.snapshot`.
4. **CORS**: El frontend asume que el backend está en `http://localhost:8000/api`.
