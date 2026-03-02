from apps.worlds.models import World
from apps.timeline.models import Timeline

def run():
    world, created = World.objects.get_or_create(
        name="Noctaris",
        defaults={
            "description": "Un mundo sumido en la oscuridad perpetua donde las emociones alimentan la magia.",
            "genre": "Dark Fantasy",
            "emotional_physics": {
                "base_atmosphere": "melancholic",
                "emotional_multipliers": {
                    "joy": 0.7,
                    "sadness": 1.3,
                    "fear": 1.2,
                    "anger": 1.1,
                    "surprise": 0.9,
                    "trust": 0.8,
                    "anticipation": 1.0
                },
                "emotional_decay_rate": 0.1
            },
            "narrative_rules": {
                "allowed_plot_twists": ["betrayal", "sacrifice"],
                "forbidden_elements": ["happy_endings"],
                "narrative_pacing": "slow_burn",
                "tone_consistency": "dark_fantasy"
            },
            "visual_style": {
                "art_style": "anime",
                "color_palette": ["#1a1a2e", "#16213e", "#0f3460"],
                "lighting": "chiaroscuro",
                "line_thickness": "thin",
                "character_design": {
                    "eye_style": "realistic",
                    "proportions": "elongated",
                    "detail_level": "high"
                }
            }
        }
    )
    
    if created:
        Timeline.objects.get_or_create(world=world)
        print(f"World '{world.name}' created successfully.")
    else:
        print(f"World '{world.name}' already exists.")

if __name__ == "__main__":
    run()
