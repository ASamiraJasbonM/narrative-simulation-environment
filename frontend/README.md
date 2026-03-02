# World Builder & Narrative Admin - Frontend

Este es el panel de administración y visualización para el sistema de simulación narrativa. Está construido con **Angular** y diseñado para gestionar mundos, personajes y probar el motor de IA en tiempo real.

## 🚀 Características Principales

### 1. **Admin Dashboard**
- Interfaz moderna con barra lateral colapsable.
- Gestión completa de Mundos y sus reglas.
- Gestión de personajes y sus perfiles psicológicos.

### 2. **Probar Agente Narrativo (`AgentTest`)**
- **Simulación en Tiempo Real:** Envía decisiones y recibe escenas generadas por Gemini.
- **Visualización Estructural:** Muestra diálogos, descripciones y sugerencias visuales por separado.
- **Métricas Emocionales:** Barras de progreso dinámicas que muestran el estado de ánimo de los personajes tras cada evento.
- **Director Mode (Debug):** Panel expandible para ver los prompts exactos y las respuestas raw de la IA.

### 3. **Física Emocional**
- Configuración visual de multiplicadores y atmósferas globales.

## 🛠️ Tecnologías

- **Framework:** Angular 21+.
- **Estilos:** Vanilla CSS / Flexbox / CSS Grid.
- **Iconos:** FontAwesome 6 (vía CDN).
- **Comunicación:** RxJS + HttpClient.

## ⚙️ Configuración y Ejecución

1. **Instalación de Dependencias:**
   ```bash
   npm install
   ```

2. **Ejecución en Desarrollo:**
   ```bash
   npm start
   ```
   La aplicación estará disponible en `http://localhost:4200`.

3. **Conexión con el Backend:**
   Por defecto, la aplicación apunta a `http://localhost:8000/api`. Asegúrate de que el servidor Django esté corriendo.

## 📂 Estructura del Proyecto

- `src/app/admin/`: Módulo principal de administración.
- `src/app/admin/pages/`: Componentes de página (Mundos, Personajes, Test de Agente).
- `src/app/admin/services/`: `AdminService` centraliza todas las llamadas a la API.
- `src/app/app.routes.ts`: Configuración de rutas con carga perezosa (*lazy loading*).
