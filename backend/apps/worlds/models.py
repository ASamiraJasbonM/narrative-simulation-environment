from django.db import models
import uuid

class World(models.Model):
    """Universo narrativo con sus reglas y física emocional"""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=100)
    description = models.TextField()
    genre = models.CharField(max_length=50)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    # Física emocional del mundo
    emotional_physics = models.JSONField(default=dict, help_text="""
        {
            "base_atmosphere": "melancholic",  # atmósfera base
            "emotional_multipliers": {
                "joy": 0.7,      # la alegría se atenúa
                "sadness": 1.3,   # la tristeza se amplifica
                "fear": 1.2,
                "anger": 1.1,
                "surprise": 0.9,
                "trust": 0.8
            },
            "emotional_decay_rate": 0.1,  # qué tan rápido cambian las emociones
            "emotional_thresholds": {
                "trauma": 80,      # umbral para eventos traumáticos
                "breakthrough": 90  # umbral para revelaciones
            }
        }
    """)
    
    # Reglas narrativas
    narrative_rules = models.JSONField(default=dict, help_text="""
        {
            "allowed_plot_twists": ["betrayal", "revelation", "sacrifice"],
            "forbidden_elements": ["deus_ex_machina", "happy_endings"],
            "narrative_pacing": "slow_burn",  # o "fast_paced"
            "tone_consistency": "dark_fantasy"
        }
    """)
    
    # Estilo visual global (WB-04)
    visual_style = models.JSONField(default=dict, help_text="""
        {
            "art_style": "anime",  # anime, realistic, watercolor, etc.
            "color_palette": ["#2d1b2d", "#4a2b4a", "#6b3f6b"],
            "lighting": "chiaroscuro",
            "line_thickness": "variable",
            "mood_indicators": ["color_grading", "shadow_density"],
            "character_design": {
                "eye_style": "large_detailed",
                "proportions": "stylized",
                "detail_level": "high"
            }
        }
    """)
    
    # Metadatos
    is_active = models.BooleanField(default=True)
    version = models.IntegerField(default=1)
    
    class Meta:
        indexes = [
            models.Index(fields=['genre']),
            models.Index(fields=['created_at']),
        ]

class Location(models.Model):
    """Lugares dentro del mundo (WB-02)"""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    world = models.ForeignKey(World, on_delete=models.CASCADE, related_name='locations')
    name = models.CharField(max_length=100)
    description = models.TextField()
    
    # Modificadores del lugar
    emotional_modifiers = models.JSONField(default=dict, help_text="""
        {
            "joy": 0.5,      # lugar triste reduce la alegría
            "fear": 1.5,      # lugar tenebroso aumenta miedo
            "atmosphere": "oppressive"
        }
    """)
    
    visual_subpalette = models.JSONField(default=dict, help_text="""
        {
            "dominant_colors": ["#2a1f2a", "#3d2a3d"],
            "lighting_modifier": "dim",
            "special_effects": ["fog", "shadows"]
        }
    """)
    
    # Conexiones con otros lugares
    connections = models.ManyToManyField('self', through='LocationConnection', symmetrical=False)
    
    # Metadatos
    importance = models.IntegerField(default=1)  # 1-10 qué tan importante es
    is_discovered = models.BooleanField(default=False)
    
    class Meta:
        unique_together = ['world', 'name']

class LocationConnection(models.Model):
    """Conexiones entre lugares (caminos, portales, etc.)"""
    from_location = models.ForeignKey(Location, on_delete=models.CASCADE, related_name='connections_from')
    to_location = models.ForeignKey(Location, on_delete=models.CASCADE, related_name='connections_to')
    connection_type = models.CharField(max_length=50, choices=[
        ('path', 'Camino'),
        ('portal', 'Portal Mágico'),
        ('hidden', 'Pasaje Secreto'),
        ('forbidden', 'Camino Prohibido')
    ])
    requirements = models.JSONField(default=dict)  # requisitos para usar esta conexión