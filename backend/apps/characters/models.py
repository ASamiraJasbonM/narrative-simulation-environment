# backend/apps/characters/models.py
from django.db import models
from apps.worlds.models import World, Location
import uuid
from django.utils import timezone

class Character(models.Model):
    """Personajes con estado emocional dinámico"""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    world = models.ForeignKey(World, on_delete=models.CASCADE, related_name='characters')
    name = models.CharField(max_length=100)
    
    # Perfil del personaje
    profile = models.JSONField(default=dict, help_text="""
        {
            "role": "protagonist",  # protagonist, antagonist, mentor, etc.
            "archetype": "hero",
            "backstory": "texto de backstory",
            "motivation": "texto de motivación",
            "fears": ["miedo1", "miedo2"],
            "desires": ["deseo1", "deseo2"],
            "secrets": ["secreto1"]
        }
    """)
    
    # Personalidad (rasgos Big Five adaptados)
    personality = models.JSONField(default=dict, help_text="""
        {
            "openness": 0.7,      # 0-1
            "conscientiousness": 0.5,
            "extraversion": 0.3,
            "agreeableness": 0.6,
            "neuroticism": 0.8
        }
    """)
    
    # Estado emocional actual (vector)
    current_emotional_state = models.JSONField(default=dict, help_text="""
        {
            "joy": 50,
            "sadness": 50,
            "fear": 50,
            "anger": 50,
            "surprise": 50,
            "trust": 50,
            "anticipation": 50
        }
    """)
    
    # Historia emocional (para análisis de arcos)
    emotional_history = models.JSONField(default=list)  # lista de snapshots
    
    # Relaciones con otros personajes
    relationships = models.JSONField(default=dict, help_text="""
        {
            "character_id": {
                "type": "friend/enemy/lover",
                "intensity": 0.8,
                "trust": 0.6,
                "history": []
            }
        }
    """)
    
    # Atributos físicos y visuales
    appearance = models.JSONField(default=dict, help_text="""
        {
            "age_appearance": "young",
            "hair_style": "long",
            "hair_color": "black",
            "eye_color": "golden",
            "distinctive_features": ["scar", "tattoo"],
            "typical_clothing": ["robe", "cloak"],
            "height": "tall",
            "build": "slender"
        }
    """)
    
    # Habilidades narrativas
    narrative_abilities = models.JSONField(default=dict, help_text="""
        {
            "combat": 0.6,
            "magic": 0.8,
            "stealth": 0.4,
            "persuasion": 0.7,
            "perception": 0.5
        }
    """)
    
    # Metadatos
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    current_location = models.ForeignKey(Location, on_delete=models.SET_NULL, null=True, blank=True)
    
    class Meta:
        indexes = [
            models.Index(fields=['world', 'name']),
        ]
    
    def update_emotional_state(self, event_impact):
        """
        Actualiza el estado emocional basado en un evento
        event_impact: dict con cambios emocionales y contexto
        """
        world = self.world
        multipliers = world.emotional_physics.get('emotional_multipliers', {})
        
        for emotion, change in event_impact.get('emotional_changes', {}).items():
            if emotion in self.current_emotional_state:
                # Aplicar multiplicador del mundo
                multiplier = multipliers.get(emotion, 1.0)
                # Aplicar modificador de ubicación actual
                if self.current_location:
                    location_mod = self.current_location.emotional_modifiers.get(emotion, 1.0)
                    multiplier *= location_mod
                
                # Calcular nuevo valor
                new_value = self.current_emotional_state[emotion] + (change * multiplier * 10)
                # Mantener en rango 0-100
                self.current_emotional_state[emotion] = max(0, min(100, new_value))
        
        # Registrar en historia
        self.emotional_history.append({
            'timestamp': timezone.now().isoformat(),
            'state': self.current_emotional_state.copy(),
            'trigger': event_impact.get('trigger', 'unknown')
        })
        
        # Mantener solo últimos 100 estados
        if len(self.emotional_history) > 100:
            self.emotional_history = self.emotional_history[-100:]
        
        self.save()