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

class NarrativeViewSet(viewsets.ViewSet):
    """API para interactuar con el motor narrativo"""
    
    @action(detail=True, methods=['post'])
    async def start_story(self, request, pk=None):
        """Inicia una nueva historia en un mundo"""
        world = await get_object_or_404(World, pk=pk)
        
        # Inicializar motor narrativo
        engine = NarrativeEngine(world.id)
        await engine.initialize()
        
        # Generar escena inicial
        initial_scene = await engine.generate_next_scene()
        
        return Response({
            'world': WorldSerializer(world).data,
            'initial_scene': initial_scene,
            'timeline_id': str(engine.timeline.id)
        })
    
    @action(detail=False, methods=['post'])
    async def make_decision(self, request):
        """Procesa una decisión del usuario y genera siguiente escena"""
        timeline_id = request.data.get('timeline_id')
        decision = request.data.get('decision')
        
        # Obtener timeline y mundo
        timeline = await get_object_or_404(Timeline, pk=timeline_id)
        
        # Inicializar motor
        engine = NarrativeEngine(timeline.world.id)
        await engine.initialize()
        
        # Generar siguiente escena
        next_scene = await engine.generate_next_scene(decision)
        
        return Response({
            'scene': next_scene,
            'available_choices': next_scene.get('user_choices', [])
        })
    
    @action(detail=True, methods=['get'])
    async def get_timeline(self, request, pk=None):
        """Obtiene la línea de tiempo completa"""
        timeline = await get_object_or_404(Timeline, world_id=pk)
        events = await sync_to_async(list)(
            timeline.events.all().select_related('location').order_by('order')
        )
        
        return Response({
            'timeline': TimelineSerializer(timeline).data,
            'events': [{
                'id': str(e.id),
                'title': e.title,
                'description': e.description,
                'type': e.event_type,
                'timestamp': e.timestamp,
                'location': e.location.name if e.location else None,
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
    
    @action(detail=True, methods=['post'])
    def configure_emotional_physics(self, request, pk=None):
        """Configura la física emocional de un mundo"""
        world = self.get_object()
        world.emotional_physics = request.data
        world.save()
        return Response({'status': 'emotional physics updated'})