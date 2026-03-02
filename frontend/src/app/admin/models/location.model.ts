// frontend/src/app/admin/models/location.model.ts
export interface Location {
  id?: string;
  world: string;
  name: string;
  description: string;
  
  emotional_modifiers: {
    [emotion: string]: number;  // joy: 1.5, fear: 0.8, etc.
  };
  
  visual_subpalette: {
    dominant_colors: string[];
    lighting_modifier: string;
    special_effects: string[];
  };
  
  importance: number;  // 1-10
  is_discovered: boolean;
}
