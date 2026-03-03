# backend/apps/engine/views.py
from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.shortcuts import get_object_or_404
import asyncio
from .narrative_engine import NarrativeEngine
from apps.worlds.models import World
from apps.timeline.models import Timeline, TimelineEvent
from .serializers import (
    WorldSerializer, CharacterSerializer, 
    TimelineSerializer, SceneResponseSerializer
)

from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.shortcuts import get_object_or_404
from asgiref.sync import async_to_sync, sync_to_async
import json
from .narrative_engine import NarrativeEngine
from apps.worlds.models import World
from apps.timeline.models import Timeline, TimelineEvent
from .serializers import (
    WorldSerializer, CharacterSerializer, 
    TimelineSerializer, SceneResponseSerializer
)

class NarrativeViewSet(viewsets.ViewSet):
    """API para interactuar con el motor narrativo"""
    
    @action(detail=True, methods=['post'])
    def start_story(self, request, pk=None):
        """Inicia una nueva historia en un mundo"""
        world = get_object_or_404(World, pk=pk)
        
        # Inicializar motor narrativo (Sincronizado)
        engine = NarrativeEngine(world.id)
        async_to_sync(engine.initialize)()
        
        # Generar escena inicial
        initial_scene = async_to_sync(engine.generate_next_scene)()
        
        return Response({
            'world': WorldSerializer(world).data,
            'initial_scene': initial_scene,
            'timeline_id': str(engine.timeline.id)
        })
    
    @action(detail=False, methods=['post'])
    def make_decision(self, request):
        """Procesa una decisión del usuario y genera siguiente escena"""
        timeline_id = request.data.get('timeline_id')
        decision = request.data.get('decision')
        
        # Obtener timeline y mundo
        timeline = get_object_or_404(Timeline, pk=timeline_id)
        
        # Inicializar motor
        engine = NarrativeEngine(timeline.world.id)
        async_to_sync(engine.initialize)()
        
        # Generar siguiente escena
        next_scene = async_to_sync(engine.generate_next_scene)(decision)
        
        return Response({
            'scene': next_scene,
            'available_choices': next_scene.get('user_choices', [])
        })
    
    @action(detail=True, methods=['get'])
    def get_timeline(self, request, pk=None):
        """Obtiene la línea de tiempo completa"""
        timeline = get_object_or_404(Timeline, world_id=pk)
        events = timeline.events.all().order_by('order')
        
        return Response({
            'timeline': TimelineSerializer(timeline).data,
            'events': [{
                'id': str(e.id),
                'title': e.title,
                'description': e.description,
                'type': e.event_type,
                'timestamp': e.timestamp,
                'emotional_impact': e.narrative_impact
            } for e in events]
        })

class WorldBuilderViewSet(viewsets.ModelViewSet):
    """API para el World Builder (modo admin)"""
    queryset = World.objects.all()
    serializer_class = WorldSerializer
    
    @action(detail=True, methods=['post'])
    def add_character(self, request, pk=None):
        """Añade un personaje a un mundo"""
        world = self.get_object()
        serializer = CharacterSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save(world=world)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=True, methods=['get'])
    def characters(self, request, pk=None):
        """Lista los personajes de un mundo específico"""
        world = self.get_object()
        characters = world.characters.all()
        serializer = CharacterSerializer(characters, many=True)
        return Response(serializer.data)

    @action(detail=True, methods=['get'])
    def locations(self, request, pk=None):
        """Lista los lugares de un mundo específico"""
        world = self.get_object()
        locations = world.locations.all()
        # Aquí asumo que tienes un LocationSerializer, si no, lo crearemos
        return Response([{
            'id': str(l.id),
            'name': l.name,
            'description': l.description,
            'importance': l.importance,
            'is_discovered': l.is_discovered,
            'emotional_modifiers': l.emotional_modifiers,
            'visual_subpalette': l.visual_subpalette
        } for l in locations])

    @action(detail=True, methods=['post'])
    def add_location(self, request, pk=None):
        """Añade un lugar a un mundo"""
        world = self.get_object()
        from apps.worlds.models import Location
        location = Location.objects.create(
            world=world,
            name=request.data.get('name'),
            description=request.data.get('description', ''),
            importance=request.data.get('importance', 5),
            is_discovered=request.data.get('is_discovered', True),
            emotional_modifiers=request.data.get('emotional_modifiers', {}),
            visual_subpalette=request.data.get('visual_subpalette', {})
        )
        return Response({'id': str(location.id), 'status': 'location created'}, status=status.HTTP_201_CREATED)
    
    @action(detail=True, methods=['post'])
    def configure_emotional_physics(self, request, pk=None):
        """Configura la física emocional de un mundo"""
        world = self.get_object()
        world.emotional_physics = request.data
        world.save()
        return Response({'status': 'emotional physics updated'})