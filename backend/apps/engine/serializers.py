from rest_framework import serializers
from apps.worlds.models import World, Location
from apps.characters.models import Character
from apps.timeline.models import Timeline, TimelineEvent

class WorldSerializer(serializers.ModelSerializer):
    class Meta:
        model = World
        fields = '__all__'

class CharacterSerializer(serializers.ModelSerializer):
    class Meta:
        model = Character
        fields = '__all__'
        extra_kwargs = {
            'world': {'required': False}
        }

class TimelineEventSerializer(serializers.ModelSerializer):
    class Meta:
        model = TimelineEvent
        fields = '__all__'

class TimelineSerializer(serializers.ModelSerializer):
    events = TimelineEventSerializer(many=True, read_only=True)
    
    class Meta:
        model = Timeline
        fields = '__all__'

class SceneResponseSerializer(serializers.Serializer):
    """Serializer para la respuesta estructurada de una escena"""
    title = serializers.CharField()
    description = serializers.CharField()
    dialogue = serializers.ListField(child=serializers.DictField())
    emotional_impact = serializers.DictField()
    visual_suggestion = serializers.CharField()
    user_choices = serializers.ListField(child=serializers.DictField())
    plot_threads_advanced = serializers.ListField(child=serializers.CharField())
