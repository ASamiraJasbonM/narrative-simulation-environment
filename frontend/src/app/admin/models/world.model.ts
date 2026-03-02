// frontend/src/app/admin/models/world.model.ts
export interface World {
  id?: string;
  name: string;
  description: string;
  genre: string;
  created_at?: string;
  updated_at?: string;
  magic_level?: number;
  
  // Física emocional
  emotional_physics: {
    base_atmosphere: 'oppressive' | 'hopeful' | 'neutral' | 'melancholic';
    emotional_multipliers: {
      joy: number;
      sadness: number;
      fear: number;
      anger: number;
      surprise: number;
      trust: number;
    };
    emotional_decay_rate: number;
    emotional_thresholds?: {
      trauma: number;
      breakthrough: number;
    };
  };
  
  // Reglas narrativas
  narrative_rules: {
    allowed_plot_twists: string[];
    forbidden_elements: string[];
    narrative_pacing: 'slow_burn' | 'fast_paced' | 'balanced';
    tone_consistency: string;
  };
  
  // Estilo visual
  visual_style: {
    art_style: string;
    color_palette: string[];
    lighting: string;
    line_thickness: string;
    character_design: {
      eye_style: string;
      proportions: string;
      detail_level: string;
    };
  };
  
  is_active?: boolean;
}
