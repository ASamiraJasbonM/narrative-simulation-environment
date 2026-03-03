# 🤖 Guía Técnica y Mapa de Interacciones del Backend

Este documento es la referencia definitiva para entender la arquitectura, componentes, funciones y cómo interactúan las distintas partes del sistema.

---

## 🏗️ Mapa de Interacciones (Interconectividad)

El backend opera como un ecosistema donde el **Motor Narrativo** actúa como el orquestador central.

### Dependencias de Datos:
1. **World (Ancla)**: Es el objeto raíz. Sin un Mundo, no existen Personajes ni Línea de Tiempo.
2. **Character -> World**: Cada personaje pertenece a un mundo. Su "física" emocional está dictada por las reglas del mundo.
3. **Timeline -> World**: Existe una relación 1:1. El Timeline registra todo lo que sucede en ese universo.
4. **Location -> World**: Define los escenarios físicos donde los personajes interactúan.

### Flujo de Trabajo del Motor (`NarrativeEngine`):
- **LEE de**: `World` (reglas), `Character` (estados actuales) y `Timeline` (historia reciente).
- **PROCESA con**: Gemini IA (SDK `google-genai`).
- **ESCRIBE en**: `Timeline` (nuevos eventos) y `Character` (actualiza sus emociones).

---

## 📂 Componentes y Funciones por Aplicación

### 1. `apps/worlds` (El Escenario)
**Elementos:**
- `World`: Define el género, la atmósfera y las reglas de la física emocional.
- `Location`: Define lugares específicos con modificadores de ambiente.
- `LocationConnection`: Mapa de cómo se conectan los lugares (caminos, portales).

**Funciones Clave:**
- `configure_emotional_physics`: Ajusta los multiplicadores de cómo afectan los eventos a las emociones (ej: x1.3 a la tristeza).

### 2. `apps/characters` (La Psicología)
**Elementos:**
- `Character`: Almacena el perfil (Big Five), estado emocional actual (vector 0-100) y relaciones.

**Funciones Clave:**
- `update_emotional_state(event_impact)`: **(Crítica)** Calcula el nuevo estado emocional del personaje multiplicando el impacto del evento por los factores del Mundo y la Ubicación actual. Guarda un snapshot en `emotional_history`.

### 3. `apps/timeline` (La Memoria)
**Elementos:**
- `Timeline`: Contenedor principal de la historia. Almacena métricas de tensión y ritmo.
- `TimelineEvent`: Registro de cada escena, diálogo o acción generada.
- `PlotThread`: Seguimiento de subtramas activas y su progreso (0-100%).

### 4. `apps/engine` (El Cerebro)
**Elementos:**
- `NarrativeEngine`: Clase Python pura que gestiona la lógica de IA.
- `serializers.py`: Traduce modelos de Django a JSON para el frontend y la IA.
- `views.py`: Expone los endpoints de la API (DRF).

**Funciones Clave del Motor:**
- `initialize()`: Carga el estado completo del mundo y personajes en memoria.
- `_structural_director()`: Lógica que decide si toca una escena de acción, diálogo o clímax según la tensión.
- `_creative_director()`: Interactúa con Gemini para generar la narrativa creativa.
- `_record_event()`: Persiste la salida de la IA en la base de datos de la línea de tiempo.

---

## 📍 Mapa de Endpoints de la API

| Endpoint | Método | Acción | Partes que Interactúan |
| :--- | :--- | :--- | :--- |
| `/api/worlds/` | GET/POST | CRUD de Mundos | World |
| `/api/worlds/{id}/characters/` | GET | Listar personajes | World + Character |
| `/api/worlds/{id}/add_character/` | POST | Crear personaje | World + Character |
| `/api/narrative/{id}/start_story/` | POST | Iniciar simulación | Engine + World + Timeline |
| `/api/narrative/make_decision/` | POST | Avanzar historia | Engine + Character + Timeline |
| `/api/narrative/{id}/get_timeline/` | GET | Ver historia | Timeline + TimelineEvent |

---

## 💻 Comandos de Consola (PowerShell)

### Mantenimiento de Base de Datos
```powershell
# Sincronizar cambios en modelos
..\.venv\Scripts\python.exe manage.py makemigrations; ..\.venv\Scripts\python.exe manage.py migrate

# Reset total (Borra todo y recrea tablas)
Remove-Item db.sqlite3 -Force; ..\.venv\Scripts\python.exe manage.py migrate
```

### Inicialización de Datos
```powershell
# Crear admin (admin/admin)
$env:DJANGO_SUPERUSER_PASSWORD='admin'; $env:DJANGO_SUPERUSER_USERNAME='admin'; $env:DJANGO_SUPERUSER_EMAIL='admin@example.com'; ..\.venv\Scripts\python.exe manage.py createsuperuser --noinput

# Ejecutar Seed de Mundos
..\.venv\Scripts\python.exe manage.py shell -c "import sys; sys.path.append('scripts'); import seed_worlds; seed_worlds.run()"
```

---

## ⚠️ Mandatos de Desarrollo IA
1. **Modelos**: Nunca modifiques campos en `models.py` sin correr `makemigrations`.
2. **Serializadores**: Si añades un campo a un modelo, actualiza `apps/engine/serializers.py` o no será visible en el frontend.
3. **Async**: Las vistas de narrativa son asíncronas. Usa siempre `sync_to_async` para llamadas al ORM dentro de funciones `async`.
