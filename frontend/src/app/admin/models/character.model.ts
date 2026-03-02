// frontend/src/app/admin/models/character.model.ts
export interface Character {
  id?: string;
  world?: string;
  name: string;
  
  // Perfil del personaje
  profile: {
    role: 'protagonist' | 'antagonist' | 'mentor' | 'sidekick' | 'neutral' | 'love_interest' | 'villain';
    archetype: string;
    backstory: string;
    motivation: string;
    fears: string[];
    desires: string[];
    secrets: string[];
  };
  
  // Personalidad (rasgos Big Five)
  personality: {
    openness: number;        // 0-1: Apertura a experiencias
    conscientiousness: number; // 0-1: Responsabilidad
    extraversion: number;    // 0-1: Extraversión
    agreeableness: number;   // 0-1: Amabilidad
    neuroticism: number;     // 0-1: Neuroticismo
  };
  
  // Estado emocional actual
  current_emotional_state: {
    joy: number;        // 0-100
    sadness: number;    // 0-100
    fear: number;       // 0-100
    anger: number;      // 0-100
    surprise: number;   // 0-100
    trust: number;      // 0-100
    anticipation: number; // 0-100
  };
  
  // Relaciones con otros personajes
  relationships: {
    [characterId: string]: {
      type: 'friend' | 'enemy' | 'lover' | 'family' | 'rival' | 'mentor' | 'student';
      intensity: number;  // 0-1
      trust: number;      // 0-1
      history: string[];
    };
  };
  
  // Apariencia física
  appearance: {
    age_appearance: string;
    hair_style: string;
    hair_color: string;
    eye_color: string;
    distinctive_features: string[];
    typical_clothing: string[];
    height: 'short' | 'average' | 'tall' | 'very_tall';
    build: 'slim' | 'athletic' | 'heavy' | 'delicate';
  };
  
  // Habilidades narrativas
  narrative_abilities: {
    [key: string]: number;  // combat, magic, stealth, persuasion, etc.
  };
  
  // Ubicación actual
  current_location?: string;
  
  // Metadatos
  created_at?: string;
  updated_at?: string;
}
