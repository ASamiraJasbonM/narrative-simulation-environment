# 🌌 Narrative Simulation Environment - Guía Maestra (Gemini CLI)

Este es el documento central de referencia para el proyecto. Aquí se explica la arquitectura global, la interconexión entre el frontend y el backend, y el uso del motor narrativo impulsado por IA.

---

## 🏛️ Arquitectura del Sistema

El proyecto es un ecosistema de simulación narrativa compuesto por tres capas principales:

1.  **Backend (Django + DRF)**: Gestiona la persistencia de datos, la lógica de la "física emocional" y la orquestación con la IA.
2.  **Frontend (Angular)**: Interfaz de administración (World Builder) para crear universos y probar el agente en tiempo real.
3.  **Cerebro (Gemini IA)**: Genera la narrativa dinámica, diálogos y descripciones visuales basadas en el contexto del mundo y los personajes.

---

## 📂 Mapa de Carpetas y Relevancia

### 🔧 [Backend](./backend/GEMINI.md)
*   **Relevancia**: Es la "Fuente de Verdad". Define las reglas de juego de cada mundo.
*   **Interacción**: Recibe peticiones del frontend, consulta el estado actual en la DB, solicita a Gemini la siguiente escena y actualiza los vectores emocionales de los personajes.
*   **Estructura**:
    *   `apps/worlds`: Universos y reglas físicas.
    *   `apps/characters`: Psicología y emociones (Big Five).
    *   `apps/timeline`: Registro histórico y métricas de tensión.
    *   `apps/engine`: El motor de IA (`NarrativeEngine`).

### 🎨 [Frontend](./frontend/GEMINI.md)
*   **Relevancia**: Es la herramienta de autor. Permite visualizar y manipular los mundos.
*   **Interacción**: Envía comandos de creación/edición al backend y visualiza los resultados de la simulación mediante componentes reactivos.
*   **Estructura**:
    *   `admin/pages`: Vistas de Mundos, Personajes y Simulación.
    *   `admin/services`: Comunicación vía API REST.
    *   `admin/models`: Interfaces para asegurar consistencia de datos.

---

## 🔄 Flujo de Interacción Crítico

1.  **Autoría**: El usuario crea un **World** (reglas) y **Characters** (psicología) en el Frontend.
2.  **Inicialización**: Se llama a `start_story/`, el Backend crea un **Timeline** y el **NarrativeEngine** carga el contexto.
3.  **Bucle de Simulación**:
    *   Frontend envía `make_decision`.
    *   `NarrativeEngine` analiza la tensión actual.
    *   **IA Gemini** genera una respuesta JSON con diálogos e impactos emocionales.
    *   Backend aplica los multiplicadores de la **Física Emocional** del mundo a los personajes.
    *   Frontend actualiza las barras de progreso emocional y muestra la nueva escena.

---

## 🏗️ Estructura de Modelos (Resumen)

| Modelo | Campo Clave | Propósito |
| :--- | :--- | :--- |
| **World** | `emotional_physics` | Define si el mundo es opresivo, esperanzador, etc. |
| **Character** | `personality` | Rasgos Big Five que dictan cómo reacciona a la IA. |
| **Character** | `emotional_state` | Vector dinámico (0-100) que cambia tras cada escena. |
| **Timeline** | `narrative_metrics` | Controla la tensión y el ritmo de la historia. |
| **Event** | `narrative_impact` | Registra qué emociones cambiaron en qué personajes. |

---

## 💻 Comandos Esenciales

### Backend
```powershell
# Sincronizar DB
cd backend; ..\.venv\Scripts\python.exe manage.py migrate

# Datos iniciales (Noctaris)
..\.venv\Scripts\python.exe manage.py shell -c "import sys; sys.path.append('scripts'); import seed_worlds; seed_worlds.run()"

# Servidor
..\.venv\Scripts\python.exe manage.py runserver
```

### Frontend
```powershell
# Instalar y Ejecutar
cd frontend; npm install; npm start
```

---

## 🔗 Referencias Detalladas
*   Para lógica de IA, modelos Django y API: Ver [**Backend GEMINI.md**](./backend/GEMINI.md)
*   Para lógica de UI, formularios y servicios Angular: Ver [**Frontend GEMINI.md**](./frontend/GEMINI.md)
