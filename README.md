# 🏞️ Narrative Simulation Environment

[![Hackathon: Gemini Live Agent Challenge](https://img.shields.io/badge/Hackathon-Gemini%20Live%20Agent%20Challenge-blue)](#)

## 📝 Descripción

**Narrative Simulation Environment** no es solo un generador de historias; es un motor de simulación narrativa con "física emocional". Los usuarios experimentan una historia inmersiva, mientras que un "Director Híbrido" (una combinación de lógica programada e IA generativa) orquesta la narrativa en tiempo real. El estado emocional de los personajes y el tono de la historia evolucionan de manera dinámica según las reglas del "Mundo" en el que se desarrolla la simulación.

**Valor Aportado:**
- **Más Allá del Árbol de Diálogo:** Las consecuencias no son predefinidas, sino emergentes de la interacción entre las reglas del mundo, el estado del personaje y la creatividad de la IA.
- **Experiencia Única:** Dos mundos con reglas opuestas (ej. Oscuro vs. Luminoso) reaccionarán de manera completamente diferente ante las mismas decisiones del usuario, ofreciendo una re-jugabilidad infinita.
- **Educativo y Demostrativo:** El "Director Mode" revela el "detrás de cámaras", mostrando cómo la IA y la lógica de sistemas trabajan en conjunto, ideal para talleres y presentaciones técnicas.

## 🧭 Arquitectura Conceptual

[Incluye aquí la imagen de tu diagrama de arquitectura conceptual de 3 niveles]

## 🔄 Flujo de una Escena (Ejemplo)

1.  **Usuario** elige una opción en el frontend (Angular).
2.  **Orquestador (Backend - Django)** recibe la petición.
3.  **Structural Director (Módulo Engine)** evalúa el estado actual de la historia desde la `Timeline`.
4.  **Creative Director (Gemini 1.5 Pro)** genera el texto de la nueva escena y una descripción visual.
5.  **Character Engine (Módulo Characters)** actualiza los estados emocionales de los personajes, aplicando los multiplicadores del mundo actual.
6.  **Visual Agent (Módulo Vision)** traduce la descripción visual a un prompt y llama a una API de generación de imágenes.
7.  **Narrator (Módulo Narrative)** formatea la respuesta final.
8.  **Frontend** renderiza el nuevo texto y la imagen para el usuario.

## 🛠️ Stack Tecnológico

- **Frontend:** Angular 17
- **Backend:** Django 5 + Django REST Framework
- **Base de Datos:** PostgreSQL
- **IA:**
    - **Modelo:** Google Gemini 1.5 Pro (a través de `google-generativeai` SDK)
    - **(Opcional) Imagen:** [Elige tu API, ej. Stable Diffusion, DALL-E, o Imagen en Vertex AI]
- **Infraestructura:** Docker, Docker Compose, Google Cloud Run

## 🚀 Despliegue y Cómo Ejecutarlo

### Prerrequisitos
- Docker y Docker Compose instalados.
- Una API Key de Google AI Studio (o credenciales de Vertex AI).

### Instrucciones Rápidas
1.  Clona el repositorio: `git clone [url-repositorio]`
2.  Crea un archivo `.env` en la raíz con tu `GOOGLE_API_KEY=YOUR_KEY`.
3.  Ejecuta `docker-compose up --build`
4.  Accede a `http://localhost:4200` para el frontend y `http://localhost:8000/admin` para el backend.

*(Las instrucciones completas de desarrollo están en el README)*

## ☁️ Prueba de Implementación en Google Cloud

[Incluye un enlace a un video corto o una captura de pantalla donde se vea tu servicio en Google Cloud Run, con logs o la consola de administración.]

## 🏗️ (Bonus) Infraestructura como Código

El despliegue en Google Cloud Run está automatizado mediante scripts y archivos de configuración que se encuentran en la carpeta `/infrastructure`. Esto asegura un despliegue reproducible y profesional.