# Narrative Simulation Environment - Backend

Este es el motor de simulación narrativa basado en Django y Gemini (IA Generativa de Google). El sistema está diseñado para crear mundos dinámicos donde los personajes reaccionan emocionalmente a los eventos y la narrativa se adapta en tiempo real.

## 🚀 Arquitectura del Sistema

El backend está dividido en aplicaciones modulares que separan las responsabilidades del mundo, los personajes y el motor de IA:

### 1. **World Builder (`apps.worlds`)**
Define la "física" de la simulación:
- **Emotional Physics:** Reglas de cómo se propagan las emociones (ej: la tristeza se amplifica un 30% en este mundo).
- **Narrative Rules:** Restricciones de género y tono.
- **Visual Styles:** Guías para la generación de imágenes (paletas, estilos artísticos).
- **Locations:** Lugares con sus propios modificadores emocionales.

### 2. **Character Engine (`apps.characters`)**
Gestiona personajes con profundidad psicológica:
- **Estados Emocionales:** Vectores dinámicos (Alegría, Tristeza, Miedo, etc.).
- **Personalidad:** Basada en el modelo Big Five.
- **Relaciones:** Vínculos dinámicos entre personajes.

### 3. **Timeline Manager (`apps.timeline`)**
Mantiene el estado de la historia:
- **Eventos:** Registro histórico de cada escena.
- **Métricas:** Niveles de tensión, intensidad y ritmo global.
- **Plot Threads:** Hilos narrativos activos y su progreso.

### 4. **Narrative Engine (`apps.engine`) - El Cerebro**
Orquesta la generación de contenido usando **Gemini 1.5 Pro**:
1. **Structural Director:** Analiza las métricas y decide qué tipo de escena es apropiada ahora.
2. **Creative Director:** Envía un "brief" estructurado a Gemini para generar diálogos y narrativa.
3. **Integrator:** Actualiza automáticamente las emociones de los personajes y la línea de tiempo tras cada respuesta.

## 🛠️ Tecnologías

- **Framework:** Django 5.1 + Django REST Framework.
- **IA:** Google GenAI SDK (Gemini 1.5 Pro).
- **Base de Datos:** SQLite (desarrollo).
- **Gestión de Paquetes:** `uv`.

## ⚙️ Configuración

1. **Variables de Entorno:**
   Crea un archivo `.env` en la raíz (o configura en tu shell):
   ```env
   GOOGLE_API_KEY=tu_api_key_de_google_aqui
   ```

2. **Instalación:**
   ```bash
   uv sync
   ```

3. **Migraciones:**
   ```bash
   python manage.py migrate
   ```

4. **Ejecución:**
   ```bash
   python manage.py runserver
   ```

## 📍 API Endpoints Principales

- `GET /api/worlds/`: Listado de mundos disponibles.
- `POST /api/narrative/start_story/{world_id}/`: Inicia una nueva simulación.
- `POST /api/narrative/make_decision/`: Envía una decisión del usuario para generar la siguiente escena.
- `GET /api/narrative/get_timeline/{world_id}/`: Historial completo de la historia.
