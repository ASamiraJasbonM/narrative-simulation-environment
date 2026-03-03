# backend/apps/engine/views.py
from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.shortcuts import get_object_or_404
from asgiref.sync import async_to_sync
import json
from .narrative_engine import NarrativeEngine
from apps.worlds.models import World, Location, LocationImage
from apps.timeline.models import Timeline, TimelineEvent
from .serializers import (
    WorldSerializer, CharacterSerializer, 
    TimelineSerializer, SceneResponseSerializer,
    LocationSerializer, LocationImageSerializer
)
from apps.vision.image_generator import LocationImageGenerator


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
        serializer = LocationSerializer(locations, many=True)
        return Response(serializer.data)

    @action(detail=True, methods=['post'])
    def add_location(self, request, pk=None):
        """Añade un lugar a un mundo"""
        world = self.get_object()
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


class LocationViewSet(viewsets.ModelViewSet):
    """API para gestionar ubicaciones y generación de imágenes"""
    queryset = Location.objects.all()
    serializer_class = LocationSerializer
    
    @action(detail=True, methods=['post'])
    def generate_image(self, request, pk=None):
        """Genera una nueva imagen para un lugar"""
        location = self.get_object()
        
        # Inicializar generador
        generator = LocationImageGenerator()
        
        # Ejecutar generación asíncrona
        try:
            image = async_to_sync(generator.generate_location_image)(location)
            
            return Response({
                'status': 'success',
                'image_id': str(image.id),
                'image_url': image.get_image_url(),
                'prompt': image.prompt_used,
                'generation_status': image.generation_status
            })
        except Exception as e:
            return Response({
                'status': 'error',
                'error': str(e)
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
    
    @action(detail=True, methods=['get'])
    def images(self, request, pk=None):
        """Obtiene todas las imágenes de un lugar"""
        location = self.get_object()
        images = location.images.all().order_by('-created_at')
        serializer = LocationImageSerializer(images, many=True)
        return Response(serializer.data)
    
    @action(detail=True, methods=['post'])
    def set_active_image(self, request, pk=None):
        """Establece una imagen como activa para el lugar"""
        location = self.get_object()
        image_id = request.data.get('image_id')
        
        try:
            image = LocationImage.objects.get(id=image_id, location=location)
            image.set_as_active()
            
            return Response({
                'status': 'success',
                'active_image_id': str(image.id)
            })
        except LocationImage.DoesNotExist:
            return Response({
                'status': 'error',
                'error': 'Image not found'
            }, status=status.HTTP_404_NOT_FOUND)
    
    @action(detail=True, methods=['post'])
    def generate_tree_images(self, request, pk=None):
        """Genera imágenes para todo el árbol de lugares"""
        location = self.get_object()
        generator = LocationImageGenerator()
        
        try:
            results = async_to_sync(generator.generate_for_location_tree)(location)
            
            return Response({
                'status': 'processing',
                'results': results
            })
        except Exception as e:
            return Response({
                'status': 'error',
                'error': str(e)
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
