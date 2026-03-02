from django.db import models
import uuid
from apps.worlds.models import World

class Timeline(models.Model):
    """Línea de tiempo de un mundo"""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    world = models.OneToOneField(World, on_delete=models.CASCADE, related_name='timeline')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    # Métricas narrativas actuales
    narrative_metrics = models.JSONField(default=dict, help_text="""
        {
            "tension_level": 20,       # 0-100
            "emotional_intensity": 30, # 0-100
            "pacing": "slow",
            "global_mood": "neutral"
        }
    """)
    
    def __str__(self):
        return f"Timeline for {self.world.name}"

class TimelineEvent(models.Model):
    """Eventos individuales en la línea de tiempo"""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    timeline = models.ForeignKey(Timeline, on_delete=models.CASCADE, related_name='events')
    order = models.IntegerField(default=0)
    title = models.CharField(max_length=200)
    description = models.TextField()
    event_type = models.CharField(max_length=50, choices=[
        ('scene', 'Escena'),
        ('dialogue', 'Diálogo'),
        ('action', 'Acción'),
        ('thought', 'Pensamiento'),
        ('revelation', 'Revelación')
    ])
    
    # Impacto en el mundo/personajes
    narrative_impact = models.JSONField(default=dict)
    timestamp = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        ordering = ['order']

class PlotThread(models.Model):
    """Hilos narrativos o tramas activas"""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    timeline = models.ForeignKey(Timeline, on_delete=models.CASCADE, related_name='plot_threads')
    name = models.CharField(max_length=200)
    description = models.TextField()
    status = models.CharField(max_length=20, choices=[
        ('active', 'Activo'),
        ('resolved', 'Resuelto'),
        ('abandoned', 'Abandonado')
    ], default='active')
    progress = models.IntegerField(default=0)  # 0-100
    thread_type = models.CharField(max_length=50) # main, side, character_arc
