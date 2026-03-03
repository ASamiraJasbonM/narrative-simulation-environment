from django.db import models
from django.utils import timezone
import uuid
import os


class World(models.Model):
    """Universo narrativo con sus reglas y física emocional"""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=100)
    description = models.TextField()
    genre = models.CharField(max_length=50)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    # Configuración JSON
    emotional_physics = models.JSONField(default=dict)
    narrative_rules = models.JSONField(default=dict)
    visual_style = models.JSONField(default=dict)
    
    is_active = models.BooleanField(default=True)
    version = models.IntegerField(default=1)

    def __str__(self):
        return self.name


class Location(models.Model):
    """Lugares dentro del mundo con jerarquía padre-hijo"""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    world = models.ForeignKey(World, on_delete=models.CASCADE, related_name='locations')
    name = models.CharField(max_length=100)
    description = models.TextField()
    
    # Relación jerárquica
    parent_location = models.ForeignKey(
        'self', 
        on_delete=models.CASCADE, 
        null=True, 
        blank=True,
        related_name='sublocations'
    )
    
    full_path = models.CharField(max_length=500, blank=True)
    hierarchy_level = models.IntegerField(default=0)
    
    # Modificadores del lugar
    emotional_modifiers = models.JSONField(default=dict)
    visual_subpalette = models.JSONField(default=dict)
    
    # Relación con la imagen activa
    active_image = models.ForeignKey(
        'LocationImage',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='+'
    )
    
    # Conexiones con otros lugares
    connections = models.ManyToManyField(
        'self', 
        through='LocationConnection', 
        symmetrical=False,
        through_fields=('from_location', 'to_location')
    )
    
    # Metadatos
    importance = models.IntegerField(default=1)
    is_discovered = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True, null=True)
    updated_at = models.DateTimeField(auto_now=True, null=True)
    
    class Meta:
        unique_together = ['world', 'full_path']
        ordering = ['hierarchy_level', 'name']
    
    def save(self, *args, **kwargs):
        """Actualizar full_path automáticamente"""
        if self.parent_location:
            self.full_path = f"{self.parent_location.full_path}/{self.name}"
            self.hierarchy_level = self.parent_location.hierarchy_level + 1
        else:
            self.full_path = self.name
            self.hierarchy_level = 0
        super().save(*args, **kwargs)
    
    def get_ancestors(self):
        """Obtener todos los lugares padre hasta la raíz"""
        ancestors = []
        current = self.parent_location
        while current:
            ancestors.append(current)
            current = current.parent_location
        return ancestors
    
    def get_descendants(self, include_self=False):
        """Obtener todos los lugares hijos recursivamente"""
        descendants = []
        if include_self:
            descendants.append(self)
        
        for child in self.sublocations.all():
            descendants.extend(child.get_descendants(include_self=True))
        
        return descendants
    
    def get_inherited_style(self):
        """Obtener el estilo visual heredado"""
        if self.visual_subpalette and any(self.visual_subpalette.values()):
            return self.visual_subpalette
        
        if self.parent_location:
            return self.parent_location.get_inherited_style()
        
        return self.world.visual_style


class LocationImage(models.Model):
    """Modelo para almacenar imágenes generadas de lugares"""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    location = models.ForeignKey(Location, on_delete=models.CASCADE, related_name='images')
    
    # Metadatos de la imagen
    title = models.CharField(max_length=200, blank=True)
    description = models.TextField(blank=True)
    
    # Prompt y respuesta de Gemini
    prompt_used = models.TextField(help_text="Prompt exacto enviado a Gemini")
    gemini_response = models.TextField(blank=True, help_text="Respuesta raw de Gemini")
    
    # Archivo de imagen
    image_file = models.ImageField(
        upload_to='location_images/%Y/%m/%d/',
        max_length=500,
        null=True,
        blank=True
    )
    image_url = models.URLField(max_length=500, blank=True, help_text="URL externa si no se almacena localmente")
    
    # Metadatos de generación
    style_version = models.CharField(max_length=50, blank=True)
    generation_params = models.JSONField(default=dict, help_text="Parámetros usados en la generación")
    
    # Estado
    is_active = models.BooleanField(default=True)
    generation_status = models.CharField(
        max_length=20,
        choices=[
            ('pending', 'Pendiente'),
            ('generating', 'Generando'),
            ('completed', 'Completada'),
            ('failed', 'Fallida')
        ],
        default='pending'
    )
    error_message = models.TextField(blank=True)
    
    # Métricas
    generation_time = models.FloatField(null=True, blank=True, help_text="Tiempo de generación en segundos")
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['location', 'is_active']),
            models.Index(fields=['generation_status']),
        ]
    
    def __str__(self):
        return f"Image for {self.location.name} - {self.created_at}"
    
    def get_image_url(self):
        """Obtener URL de la imagen (local o externa)"""
        if self.image_file:
            return self.image_file.url
        return self.image_url
    
    def set_as_active(self):
        """Establecer esta imagen como la activa para el lugar"""
        # Desactivar otras imágenes activas
        LocationImage.objects.filter(location=self.location, is_active=True).update(is_active=False)
        self.is_active = True
        self.save()
        
        # Actualizar referencia en Location
        self.location.active_image = self
        self.location.save()


class LocationImageGenerationRequest(models.Model):
    """Modelo para tracking de solicitudes de generación"""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    location = models.ForeignKey(Location, on_delete=models.CASCADE, related_name='generation_requests')
    
    # Parámetros de la solicitud
    prompt = models.TextField()
    style_reference = models.JSONField(default=dict)
    
    # Resultado
    generated_image = models.ForeignKey(
        LocationImage, 
        on_delete=models.SET_NULL, 
        null=True, 
        blank=True,
        related_name='generation_request'
    )
    
    # Estado
    status = models.CharField(
        max_length=20,
        choices=[
            ('queued', 'En cola'),
            ('processing', 'Procesando'),
            ('completed', 'Completado'),
            ('failed', 'Fallido')
        ],
        default='queued'
    )
    
    # Logs
    logs = models.JSONField(default=list)
    error_details = models.TextField(blank=True)
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    completed_at = models.DateTimeField(null=True, blank=True)
    
    class Meta:
        ordering = ['-created_at']


class LocationConnection(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    from_location = models.ForeignKey(Location, on_delete=models.CASCADE, related_name='connections_from')
    to_location = models.ForeignKey(Location, on_delete=models.CASCADE, related_name='connections_to')
    connection_type = models.CharField(max_length=50)
    requirements = models.JSONField(default=dict)
    description = models.TextField(blank=True)
    bidirectional = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True, null=True)
