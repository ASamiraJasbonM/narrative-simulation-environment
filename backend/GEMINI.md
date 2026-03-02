# 🤖 Instrucciones para Desarrolladores AI (Gemini CLI)

Este documento contiene información técnica crítica y mandatos específicos para cualquier asistente de IA que trabaje en este proyecto.

## 🧠 Lógica del Motor Narrativo (`apps.engine`)

El archivo más importante es `backend/apps/engine/narrative_engine.py`. Aquí se gestiona la orquestación con la IA.

### 1. Integración con Gemini
- Se utiliza el SDK `google-genai`. **NO USAR** `google-generativeai` (depreciado).
- Configuración: `client = genai.Client(api_key=settings.GOOGLE_API_KEY)`.
- Uso del modelo `gemini-1.5-pro` (o superior).
- Siempre solicitar respuestas en formato JSON (`response_mime_type: 'application/json'`).

### 2. Flujo de Generación
Cualquier cambio en la generación de escenas debe seguir este orden:
1. `_build_narrative_context()`: Reúne estados de personajes, mundo y timeline.
2. `_structural_director()`: Determina restricciones (tipos de escena, prohibiciones).
3. `_creative_director()`: Llama a la API de Gemini con un prompt estructurado.
4. `_update_character_states()`: Aplica los impactos emocionales devueltos por la IA.
5. `_record_event()`: Guarda el evento en la base de datos.

## 💔 Física Emocional

- El sistema de emociones es un **vector de 0 a 100**.
- Los cambios emocionales se multiplican por los valores definidos en `World.emotional_physics`.
- Si editas los modelos de personajes o el motor, asegúrate de que el impacto emocional siga siendo bidireccional (subidas y bajadas).

## ⚠️ Mandatos de Desarrollo

1. **Tipado:** Usa `from __future__ import annotations` en archivos de motor para evitar errores de referencia circular con modelos.
2. **Sincronismo:** El motor usa métodos `async`. Para llamadas a la base de datos (ORM), utiliza `sync_to_async`.
3. **JSONFields:** Casi todas las configuraciones complejas (perfiles, personalidad, física) se guardan como JSONFields. Respeta la estructura de los diccionarios predefinidos en los `help_text` de los modelos.
4. **Seguridad:** Nunca imprimas o loguees la `GOOGLE_API_KEY`.
5. **Consistencia:** Mantén los diálogos y descripciones en español, ya que es el idioma configurado para la narrativa del usuario.

## 📂 Archivos Clave para Contexto AI
- `backend/apps/engine/narrative_engine.py`: Lógica central.
- `backend/apps/characters/models.py`: Estructura del personaje.
- `backend/apps/worlds/models.py`: Reglas del mundo.
- `backend/apps/timeline/models.py`: Registro de historia.
