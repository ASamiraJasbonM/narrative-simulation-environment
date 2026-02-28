from django.contrib import admin
from .models import World, Location, LocationConnection

@admin.register(World)
class WorldAdmin(admin.ModelAdmin):
    list_display = ('name', 'genre', 'is_active', 'version', 'created_at')
    list_filter = ('genre', 'is_active')
    search_fields = ('name', 'description')
    fieldsets = (
        ('Información Básica', {
            'fields': ('name', 'description', 'genre')
        }),
        ('Física Emocional', {
            'fields': ('emotional_physics',)
        }),
        ('Reglas Narrativas', {
            'fields': ('narrative_rules',)
        }),
        ('Estilo Visual', {
            'fields': ('visual_style',)
        }),
        ('Metadatos', {
            'fields': ('is_active', 'version')
        }),
    )

@admin.register(Location)
class LocationAdmin(admin.ModelAdmin):
    list_display = ('name', 'world', 'importance', 'is_discovered')
    list_filter = ('world', 'is_discovered')
    search_fields = ('name', 'description')

@admin.register(LocationConnection)
class LocationConnectionAdmin(admin.ModelAdmin):
    list_display = ('from_location', 'to_location', 'connection_type')
    list_filter = ('connection_type',)