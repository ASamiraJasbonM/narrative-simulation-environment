# backend/apps/engine/narrative_engine.py
from __future__ import annotations
from google import genai
from django.conf import settings
from typing import Dict, List, Any, TYPE_CHECKING
import json
from asgiref.sync import sync_to_async
import logging

if TYPE_CHECKING:
    from apps.timeline.models import TimelineEvent
    from apps.characters.models import Character

logger = logging.getLogger(__name__)

class NarrativeEngine:
    """
    Motor principal que orquesta toda la narrativa usando Gemini (google-genai)
    """
    
    def __init__(self, world_id):
        self.client = genai.Client(api_key=settings.GOOGLE_API_KEY)
        self.model_name = 'gemini-1.5-pro'
        self.world_id = world_id
        self.world = None
        self.timeline = None
        self.active_characters = []
        
    async def initialize(self):
        """Carga el mundo y su estado actual"""
        from apps.worlds.models import World
        from apps.timeline.models import Timeline
        from apps.characters.models import Character
        
        self.world = await sync_to_async(World.objects.get)(id=self.world_id)
        self.timeline = await sync_to_async(Timeline.objects.get)(world=self.world)
        self.active_characters = await sync_to_async(list)(
            Character.objects.filter(world=self.world, is_active=True)
        )
        
    async def generate_next_scene(self, user_decision: str = None) -> Dict[str, Any]:
        """
        Genera la siguiente escena basada en el estado actual y la decisión del usuario
        """
        # 1. Obtener contexto actual
        context = await self._build_narrative_context()
        
        # 2. Structural Director: Define restricciones y posibilidades
        structural_brief = await self._structural_director(context, user_decision)
        
        # 3. Creative Director (Gemini): Genera la escena
        scene = await self._creative_director(structural_brief)
        
        # 4. Character Engine: Actualiza estados emocionales
        await self._update_character_states(scene)
        
        # 5. Timeline Engine: Registra el evento
        event = await self._record_event(scene)
        
        # 6. Visual Agent: Genera descripción visual para imagen
        visual_prompt = await self._generate_visual_prompt(scene)
        
        return {
            'scene': scene,
            'event_id': str(event.id),
            'visual_prompt': visual_prompt,
            'emotional_updates': self._get_emotional_summary()
        }
    
    async def _build_narrative_context(self) -> Dict[str, Any]:
        """Construye el contexto narrativo completo"""
        # Obtener últimos 5 eventos
        recent_events = await sync_to_async(list)(
            self.timeline.events.all().order_by('-order')[:5]
        )
        
        # Obtener estados emocionales actuales
        character_states = {}
        for char in self.active_characters:
            character_states[char.name] = {
                'emotional_state': char.current_emotional_state,
                'current_location': char.current_location.name if char.current_location else None,
                'relationships': char.relationships
            }
        
        # Obtener hilos narrativos activos
        active_threads = await sync_to_async(list)(
            self.timeline.plot_threads.filter(status='active')
        )
        
        return {
            'world': {
                'name': self.world.name,
                'description': self.world.description,
                'emotional_physics': self.world.emotional_physics,
                'narrative_rules': self.world.narrative_rules
            },
            'current_metrics': self.timeline.narrative_metrics,
            'recent_events': [
                {
                    'title': e.title,
                    'description': e.description,
                    'type': e.event_type,
                    'impact': e.narrative_impact
                }
                for e in recent_events
            ],
            'character_states': character_states,
            'active_plot_threads': [
                {
                    'name': t.name,
                    'progress': t.progress,
                    'type': t.thread_type
                }
                for t in active_threads
            ]
        }
    
    async def _structural_director(self, context: Dict, user_decision: str) -> Dict:
        """
        Director Estructural: Define lo que es posible y apropiado narrativamente
        """
        # Analizar estado actual
        metrics = context['current_metrics']
        
        # Determinar tipo de escena apropiada basado en métricas
        if metrics['tension_level'] > 70:
            suggested_scene_types = ['climax', 'combat', 'revelation']
        elif metrics['emotional_intensity'] > 60:
            suggested_scene_types = ['dialogue', 'thought', 'emotional_revelation']
        else:
            suggested_scene_types = ['exploration', 'dialogue', 'action']
        
        # Aplicar reglas del mundo
        forbidden = context['world']['narrative_rules'].get('forbidden_elements', [])
        
        # Analizar decisiones del usuario
        user_intent = await self._analyze_user_intent(user_decision) if user_decision else None
        
        return {
            'allowed_scene_types': suggested_scene_types,
            'forbidden_elements': forbidden,
            'required_elements': self._get_required_elements(context),
            'suggested_focus': self._determine_focus(context),
            'user_intent': user_intent,
            'emotional_constraints': self._get_emotional_constraints(context)
        }
    
    async def _creative_director(self, structural_brief: Dict) -> Dict:
        """
        Director Creativo: Usa Gemini para generar la escena real
        """
        # Construir prompt para Gemini
        prompt = self._build_creative_prompt(structural_brief)
        
        try:
            # Llamar a Gemini usando el nuevo SDK (síncrono por simplicidad en este paso, 
            # o podemos usar loop.run_in_executor si queremos ser puristas)
            response = self.client.models.generate_content(
                model=self.model_name,
                contents=prompt,
                config={
                    'response_mime_type': 'application/json'
                }
            )
            
            # Parsear respuesta
            scene_data = json.loads(response.text)
            
            return scene_data
            
        except Exception as e:
            logger.error(f"Error generating scene with Gemini: {e}")
            # Fallback a escena simple
            return self._generate_fallback_scene(structural_brief)

    def _parse_gemini_response(self, text: str) -> Dict:
        """Limpia y parsea la respuesta JSON de Gemini"""
        try:
            # Intentar encontrar el bloque JSON si hay texto alrededor
            if "```json" in text:
                text = text.split("```json")[1].split("```")[0]
            return json.loads(text.strip())
        except Exception:
            return {}

    async def _analyze_user_intent(self, user_decision: str) -> Dict:
        """Analiza la intención del usuario para guiar la narrativa"""
        return {"intent": user_decision, "type": "action"}

    def _get_required_elements(self, context: Dict) -> List[str]:
        """Determina elementos obligatorios en la siguiente escena"""
        return ["emotional_development"]

    def _determine_focus(self, context: Dict) -> str:
        """Determina el enfoque narrativo sugerido"""
        return "character_growth"

    def _get_emotional_constraints(self, context: Dict) -> Dict:
        """Define restricciones emocionales basadas en el mundo"""
        return context['world']['emotional_physics'].get('emotional_thresholds', {})

    def _generate_fallback_scene(self, structural_brief: Dict) -> Dict:
        """Genera una escena de respaldo si falla la IA"""
        return {
            "title": "Un momento de calma",
            "description": "El aire se siente pesado mientras los personajes procesan lo sucedido.",
            "dialogue": [],
            "emotional_impact": {},
            "visual_suggestion": "Un paisaje brumoso al amanecer",
            "user_choices": [{"text": "Continuar", "implications": "La historia sigue"}],
            "plot_threads_advanced": []
        }

    async def _update_narrative_metrics(self, scene: Dict):
        """Actualiza las métricas globales de la línea de tiempo"""
        metrics = self.timeline.narrative_metrics
        # Simulación de cambio de tensión
        metrics['tension_level'] = min(100, metrics.get('tension_level', 20) + 5)
        self.timeline.narrative_metrics = metrics
        await sync_to_async(self.timeline.save)()
    
    def _build_creative_prompt(self, brief: Dict) -> str:
        """Construye el prompt detallado para Gemini"""
        return f"""
        Eres un director creativo para una simulación narrativa. Genera una escena basada en el siguiente brief.
        
        CONTEXTO DEL MUNDO:
        - Reglas narrativas: {brief.get('forbidden_elements', [])}
        - Enfoque sugerido: {brief.get('suggested_focus', 'desarrollo de personaje')}
        
        TIPOS DE ESCENA PERMITIDOS: {brief.get('allowed_scene_types', ['dialogue'])}
        
        REQUERIMIENTOS:
        1. La escena debe tener un título evocador
        2. Descripción narrativa de 3-5 párrafos
        3. Diálogos si son relevantes
        4. Impacto emocional claro para cada personaje
        5. Una sugerencia visual para ilustrar la escena
        6. Posibles decisiones para el usuario (2-3 opciones)
        
        FORMATO DE RESPUESTA (JSON):
        {{
            "title": "Título de la escena",
            "description": "Descripción narrativa completa",
            "dialogue": [
                {{"character": "Nombre", "line": "Texto del diálogo"}}
            ],
            "emotional_impact": {{
                "character_name": {{
                    "joy": +/-5,
                    "sadness": +/-5,
                    "fear": +/-5,
                    "anger": +/-5
                }}
            }},
            "visual_suggestion": "Descripción detallada para ilustración",
            "user_choices": [
                {{
                    "text": "Opción 1",
                    "implications": "Consecuencias narrativas"
                }}
            ],
            "plot_threads_advanced": ["thread1"]
        }}
        
        Asegúrate de que la escena sea coherente con el mundo y avance la narrativa de manera significativa.
        """
    
    async def _update_character_states(self, scene: Dict):
        """Actualiza estados emocionales basado en la escena"""
        emotional_impacts = scene.get('emotional_impact', {})
        
        for character_name, impacts in emotional_impacts.items():
            # Encontrar el personaje
            character = next(
                (c for c in self.active_characters if c.name == character_name),
                None
            )
            
            if character:
                # Crear evento de impacto
                event_impact = {
                    'emotional_changes': impacts,
                    'trigger': scene.get('title', 'unknown')
                }
                
                # Actualizar usando el método del modelo
                await sync_to_async(character.update_emotional_state)(event_impact)
    
    async def _record_event(self, scene: Dict) -> TimelineEvent:
        """Registra el evento en la línea de tiempo"""
        from apps.timeline.models import TimelineEvent
        
        # Obtener último orden
        last_event = await sync_to_async(
            self.timeline.events.all().order_by('-order').first
        )()
        next_order = (last_event.order + 1) if last_event else 0
        
        # Crear evento
        event = await sync_to_async(TimelineEvent.objects.create)(
            timeline=self.timeline,
            event_type='scene',
            title=scene.get('title', 'Escena sin título'),
            description=scene.get('description', ''),
            narrative_impact=scene.get('emotional_impact', {}),
            order=next_order
        )
        
        # Actualizar métricas narrativas
        await self._update_narrative_metrics(scene)
        
        return event
    
    async def _generate_visual_prompt(self, scene: Dict) -> str:
        """
        Genera un prompt detallado para generación de imágenes
        """
        base_style = self.world.visual_style
        
        prompt = f"""
        {base_style.get('art_style', 'anime')} style illustration.
        Color palette: {base_style.get('color_palette', ['dark'])}.
        Lighting: {base_style.get('lighting', 'dramatic')}.
        
        Scene: {scene.get('visual_suggestion', scene.get('description', ''))}
        
        Style keywords: {base_style.get('line_thickness', 'dynamic')} lines,
        {base_style.get('character_design', {}).get('eye_style', 'expressive')} eyes,
        {base_style.get('character_design', {}).get('detail_level', 'high')} detail.
        
        Mood: Based on emotional context.
        """
        
        return prompt.strip()
    
    def _get_emotional_summary(self) -> Dict:
        """Obtiene resumen de estados emocionales actuales"""
        summary = {}
        for character in self.active_characters:
            summary[character.name] = character.current_emotional_state
        return summary