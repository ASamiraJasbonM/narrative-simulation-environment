from django.conf import settings
from django.core.files.base import ContentFile
from django.utils import timezone
import logging
import time
import json
import asyncio
from typing import Dict, Any, Optional

logger = logging.getLogger(__name__)

# Try to import google generative AI, but make it optional
try:
    import google.generativeai as genai
    GOOGLE_AI_AVAILABLE = True
except ImportError:
    GOOGLE_AI_AVAILABLE = False
    logger.warning("google.generativeai not available. Image generation will use fallback prompts.")


class LocationImageGenerator:
    """
    Servicio para generar imágenes de lugares usando Gemini
    """
    
    def __init__(self):
        if GOOGLE_AI_AVAILABLE and hasattr(settings, 'GOOGLE_API_KEY'):
            genai.configure(api_key=settings.GOOGLE_API_KEY)
            self.model = genai.GenerativeModel('gemini-1.5-pro-latest')
        else:
            self.model = None
        
    async def generate_location_image(self, location, request=None):
        """
        Genera una imagen para un lugar y la guarda en la base de datos
        """
        from apps.worlds.models import LocationImage, LocationImageGenerationRequest
        
        # Crear registro de solicitud
        generation_request = LocationImageGenerationRequest.objects.create(
            location=location,
            prompt="",  # Se actualizará después
            style_reference=location.get_inherited_style(),
            status='processing'
        )
        
        try:
            start_time = time.time()
            
            # 1. Generar prompt detallado
            prompt = await self._generate_detailed_prompt(location)
            generation_request.prompt = prompt
            generation_request.logs.append({"step": "prompt_generated", "prompt": prompt[:100] + "..."})
            generation_request.save()
            
            # 2. Generar la imagen (simulado - aquí iría la API real)
            image_data = await self._generate_image_from_prompt(prompt, location)
            
            # 3. Crear el registro de imagen
            location_image = LocationImage(
                location=location,
                title=f"{location.name} - {timezone.now().strftime('%Y-%m-%d')}",
                description=f"Imagen generada para {location.full_path}",
                prompt_used=prompt,
                gemini_response=json.dumps(image_data.get('metadata', {})),
                generation_params={
                    'style': location.get_inherited_style(),
                    'prompt_version': '1.0',
                    'model': 'imagen-3.0'
                },
                generation_status='completed',
                generation_time=time.time() - start_time
            )
            
            # 4. Guardar la imagen (simulado - aquí recibirías la imagen real)
            if image_data.get('image_url'):
                location_image.image_url = image_data['image_url']
            elif image_data.get('image_bytes'):
                # Si recibes bytes, guardar como archivo
                image_content = ContentFile(
                    image_data['image_bytes'], 
                    name=f"{location.id}_{int(time.time())}.png"
                )
                location_image.image_file.save(
                    f"{location.id}_{int(time.time())}.png",
                    image_content
                )
            
            location_image.save()
            
            # 5. Establecer como activa
            location_image.set_as_active()
            
            # 6. Actualizar solicitud
            generation_request.generated_image = location_image
            generation_request.status = 'completed'
            generation_request.completed_at = timezone.now()
            generation_request.logs.append({"step": "completed", "image_id": str(location_image.id)})
            generation_request.save()
            
            return location_image
            
        except Exception as e:
            logger.error(f"Error generating image: {e}")
            generation_request.status = 'failed'
            generation_request.error_details = str(e)
            generation_request.logs.append({"step": "error", "error": str(e)})
            generation_request.save()
            
            # Crear imagen de error
            error_image = LocationImage(
                location=location,
                title=f"Error - {location.name}",
                prompt_used=prompt if 'prompt' in locals() else "",
                generation_status='failed',
                error_message=str(e)
            )
            error_image.save()
            
            return error_image
    
    async def _generate_detailed_prompt(self, location):
        """
        Genera un prompt detallado usando Gemini
        """
        context = await self._build_location_context(location)
        
        prompt = f"""
        Como director de arte, crea un prompt detallado para generar una imagen de este lugar.
        
        CONTEXTO DEL MUNDO:
        - Mundo: {context['world_name']}
        - Género: {context['world_genre']}
        - Estilo visual: {context['world_style']}
        
        UBICACIÓN:
        - Nombre: {location.name}
        - Ruta completa: {context['full_path']}
        - Descripción: {location.description}
        
        ESTILO ESPECÍFICO:
        - Colores: {context['colors']}
        - Iluminación: {context['lighting']}
        - Efectos: {context['effects']}
        
        ATMÓSFERA EMOCIONAL:
        {context['emotional_atmosphere']}
        
        GENERA UN PROMPT QUE INCLUYA:
        1. Estilo artístico principal
        2. Composición y perspectiva
        3. Iluminación y atmósfera
        4. Colores dominantes
        5. Elementos clave del lugar
        6. Detalles ambientales
        7. Estado de ánimo
        
        El prompt debe ser coherente con la narrativa y mantener consistencia visual.
        Responde SOLO con el prompt, sin explicaciones adicionales.
        """
        
        if self.model:
            try:
                response = await self.model.generate_content_async(prompt)
                return response.text
            except Exception as e:
                logger.error(f"Error generating prompt with Gemini: {e}")
        
        return self._generate_fallback_prompt(location)
    
    async def _generate_image_from_prompt(self, prompt, location):
        """
        Genera la imagen real (simulado - implementar con API real)
        """
        # Aquí implementarías la llamada real a la API de generación de imágenes
        # Por ejemplo: Imagen de Google, DALL-E, Stable Diffusion, etc.
        
        # Simulación por ahora
        await asyncio.sleep(2)  # Simular tiempo de generación
        
        return {
            'image_url': f"https://via.placeholder.com/1024x1024?text={location.name.replace(' ', '+')}",
            'metadata': {
                'prompt': prompt,
                'model': 'imagen-3.0',
                'timestamp': str(timezone.now())
            }
        }
    
    async def _build_location_context(self, location):
        """Construye contexto detallado del lugar"""
        world = location.world
        inherited_style = location.get_inherited_style()
        ancestors = location.get_ancestors()
        
        # Construir ruta completa
        path_parts = [a.name for a in reversed(ancestors)] + [location.name]
        full_path = " → ".join(path_parts)
        
        # Analizar atmósfera emocional
        emotional_desc = []
        for emotion, modifier in location.emotional_modifiers.items():
            if emotion != 'atmosphere' and modifier != 1.0:
                if modifier > 1.2:
                    emotional_desc.append(f"fuerte sensación de {emotion}")
                elif modifier < 0.8:
                    emotional_desc.append(f"poca {emotion}")
        
        atmosphere = location.emotional_modifiers.get('atmosphere', 'neutral')
        
        return {
            'world_name': world.name,
            'world_genre': world.genre,
            'world_style': json.dumps(world.visual_style),
            'full_path': full_path,
            'colors': inherited_style.get('dominant_colors', []),
            'lighting': inherited_style.get('lighting_modifier', 'natural'),
            'effects': inherited_style.get('special_effects', []),
            'emotional_atmosphere': f"Atmósfera: {atmosphere}. {', '.join(emotional_desc)}"
        }
    
    def _generate_fallback_prompt(self, location):
        """Genera un prompt simple si Gemini falla"""
        style = location.world.visual_style.get('art_style', 'anime')
        colors = location.get_inherited_style().get('dominant_colors', ['dark tones'])
        return f"""
        {style} style illustration of {location.name}.
        {location.description}
        Atmospheric lighting, detailed environment.
        Colors: {', '.join(colors) if colors else 'dark tones'}.
        """
    
    async def generate_for_location_tree(self, root_location):
        """
        Genera imágenes para todo un árbol de lugares
        """
        locations = root_location.get_descendants(include_self=True)
        results = []
        
        for location in locations:
            try:
                image = await self.generate_location_image(location)
                results.append({
                    'location_id': str(location.id),
                    'location_name': location.name,
                    'image_id': str(image.id),
                    'status': image.generation_status
                })
            except Exception as e:
                logger.error(f"Error generating for {location.name}: {e}")
                results.append({
                    'location_id': str(location.id),
                    'location_name': location.name,
                    'error': str(e)
                })
        
        return results
