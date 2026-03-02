// frontend/src/app/admin/pages/characters/characters-list/characters-list.component.ts
import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { WorldBuilderService } from '../../../services/world-builder.service';
import { Character } from '../../../models/character.model';
import { World } from '../../../models/world.model';

@Component({
  standalone: false,
  selector: 'app-characters-list',
  template: `
    <div class="characters-list-container">
      <!-- Header -->
      <div class="header">
        <div class="header-left">
          <button class="btn-back" (click)="goBack()">
            <i class="fas fa-arrow-left"></i> Volver al Mundo
          </button>
          <h1 *ngIf="world">
            <i class="fas fa-users"></i> Personajes de {{world.name}}
          </h1>
        </div>
        <button class="btn-create" (click)="createCharacter()">
          <i class="fas fa-plus"></i> Crear Personaje
        </button>
      </div>

      <!-- Filtros y búsqueda -->
      <div class="filters-bar">
        <div class="search-box">
          <i class="fas fa-search"></i>
          <input type="text" 
                 placeholder="Buscar personaje..." 
                 [(ngModel)]="searchTerm" 
                 (ngModelChange)="filterCharacters()">
        </div>
        
        <div class="filter-options">
          <select [(ngModel)]="roleFilter" (ngModelChange)="filterCharacters()">
            <option value="">Todos los roles</option>
            <option value="protagonist">Protagonista</option>
            <option value="antagonist">Antagonista</option>
            <option value="mentor">Mentor</option>
            <option value="sidekick">Aliado</option>
            <option value="love_interest">Interés Romántico</option>
            <option value="villain">Villano</option>
          </select>
        </div>
      </div>

      <!-- Loading State -->
      <div *ngIf="loading" class="loading-state">
        <div class="spinner"></div>
        <p>Cargando personajes...</p>
      </div>

      <!-- Error State -->
      <div *ngIf="error" class="error-state">
        <i class="fas fa-exclamation-triangle"></i>
        <p>{{error}}</p>
        <button class="btn-primary" (click)="loadCharacters()">Reintentar</button>
      </div>

      <!-- Grid de Personajes -->
      <div *ngIf="!loading && !error" class="characters-grid">
        <div *ngFor="let character of filteredCharacters" 
             class="character-card"
             [class]="getRoleClass(character.profile.role)"
             (click)="viewCharacter(character.id!)">
          
          <!-- Avatar y Header -->
          <div class="card-header" [style.background]="getAvatarGradient(character)">
            <div class="character-avatar">
              <i class="fas fa-user-circle"></i>
            </div>
            <div class="character-status">
              <span class="role-badge">{{character.profile.role | titlecase}}</span>
              <span class="archetype">{{character.profile.archetype}}</span>
            </div>
          </div>

          <!-- Información Principal -->
          <div class="card-body">
            <h2>{{character.name}}</h2>
            <p class="motivation">"{{character.profile.motivation | slice:0:80}}..."</p>

            <!-- Barras de Personalidad -->
            <div class="personality-bars">
              <div class="trait" *ngFor="let trait of getPersonalityTraits(character)">
                <span class="trait-label">{{trait.label}}</span>
                <div class="trait-bar">
                  <div class="trait-fill" 
                       [style.width.%]="trait.value * 100"
                       [style.background]="trait.color">
                  </div>
                </div>
              </div>
            </div>

            <!-- Estado Emocional Actual -->
            <div class="emotional-state">
              <h4>Estado Emocional Actual</h4>
              <div class="emotion-bubbles">
                <div *ngFor="let emotion of getTopEmotions(character)" 
                     class="emotion-bubble"
                     [style.background]="getEmotionColor(emotion.name)">
                  <span class="emotion-name">{{emotion.name}}</span>
                  <span class="emotion-value">{{emotion.value}}%</span>
                </div>
              </div>
            </div>

            <!-- Habilidades -->
            <div class="abilities">
              <div *ngFor="let ability of getTopAbilities(character)" 
                   class="ability-tag">
                <i class="fas fa-star"></i>
                {{ability.name | titlecase}}
              </div>
            </div>
          </div>

          <!-- Footer con acciones -->
          <div class="card-footer">
            <div class="footer-actions">
              <button class="btn-icon" (click)="$event.stopPropagation(); editCharacter(character.id!)">
                <i class="fas fa-edit"></i>
              </button>
              <button class="btn-icon" (click)="$event.stopPropagation(); viewRelationships(character)">
                <i class="fas fa-link"></i>
              </button>
              <button class="btn-icon" (click)="$event.stopPropagation(); viewTimeline(character)">
                <i class="fas fa-history"></i>
              </button>
              <button class="btn-icon delete" (click)="$event.stopPropagation(); deleteCharacter(character.id!)">
                <i class="fas fa-trash"></i>
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Modal de Confirmación de Eliminación -->
      <div class="modal" *ngIf="showDeleteModal">
        <div class="modal-content">
          <div class="modal-header">
            <i class="fas fa-exclamation-triangle"></i>
            <h3>¿Eliminar Personaje?</h3>
          </div>
          <div class="modal-body">
            <p>Estás a punto de eliminar a <strong>{{characterToDelete?.name}}</strong>.</p>
            <p class="warning">Esta acción no se puede deshacer. Todas las relaciones y eventos asociados también serán eliminados.</p>
          </div>
          <div class="modal-footer">
            <button class="btn-cancel" (click)="showDeleteModal = false">Cancelar</button>
            <button class="btn-delete" (click)="confirmDelete()">Eliminar</button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .characters-list-container { padding: 20px; }
    .header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 30px; }
    .header-left { display: flex; align-items: center; gap: 20px; }
    .btn-back { padding: 8px 16px; background: none; border: 1px solid #ddd; border-radius: 6px; cursor: pointer; display: flex; align-items: center; gap: 8px; transition: all 0.3s; }
    .btn-create { padding: 12px 24px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; border: none; border-radius: 8px; cursor: pointer; display: flex; align-items: center; gap: 8px; font-size: 1rem; }
    .filters-bar { display: flex; gap: 20px; margin-bottom: 30px; }
    .search-box { flex: 1; position: relative; }
    .search-box i { position: absolute; left: 12px; top: 50%; transform: translateY(-50%); color: #999; }
    .search-box input { width: 100%; padding: 12px 12px 12px 40px; border: 2px solid #e0e0e0; border-radius: 8px; font-size: 1rem; }
    .filter-options select { padding: 12px; border: 2px solid #e0e0e0; border-radius: 8px; font-size: 1rem; min-width: 150px; }
    .characters-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(350px, 1fr)); gap: 25px; }
    .character-card { background: white; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 15px rgba(0,0,0,0.1); cursor: pointer; transition: transform 0.3s; }
    .character-card:hover { transform: translateY(-5px); }
    .card-header { padding: 20px; color: white; display: flex; align-items: center; gap: 15px; }
    .character-avatar i { font-size: 48px; }
    .role-badge { display: inline-block; padding: 4px 8px; background: rgba(255,255,255,0.2); border-radius: 4px; font-size: 0.8rem; margin-bottom: 5px; }
    .archetype { display: block; font-size: 0.9rem; opacity: 0.9; }
    .card-body { padding: 20px; }
    .motivation { color: #7f8c8d; font-style: italic; margin-bottom: 20px; line-height: 1.5; }
    .personality-bars { margin-bottom: 20px; }
    .trait { margin-bottom: 8px; }
    .trait-label { display: block; font-size: 0.8rem; color: #7f8c8d; margin-bottom: 3px; }
    .trait-bar { height: 6px; background: #ecf0f1; border-radius: 3px; overflow: hidden; }
    .trait-fill { height: 100%; transition: width 0.3s; }
    .emotion-bubbles { display: flex; flex-wrap: wrap; gap: 8px; }
    .emotion-bubble { padding: 4px 10px; border-radius: 20px; color: white; font-size: 0.8rem; display: flex; flex-direction: column; align-items: center; }
    .abilities { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 15px; }
    .ability-tag { padding: 4px 10px; background: #f0f0f0; border-radius: 20px; font-size: 0.8rem; display: flex; align-items: center; gap: 5px; }
    .card-footer { border-top: 1px solid #ecf0f1; padding: 15px 20px; }
    .footer-actions { display: flex; justify-content: flex-end; gap: 10px; }
    .btn-icon { width: 36px; height: 36px; border-radius: 50%; border: none; background: #f8f9fa; cursor: pointer; display: flex; align-items: center; justify-content: center; }
    .modal { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 1000; }
    .modal-content { background: white; border-radius: 12px; width: 90%; max-width: 500px; }
    .modal-header { padding: 20px; background: #f8f9fa; border-radius: 12px 12px 0 0; display: flex; align-items: center; gap: 10px; }
    .btn-delete { padding: 10px 20px; background: #e74c3c; color: white; border: none; border-radius: 6px; cursor: pointer; }
    .btn-cancel { padding: 10px 20px; border: 1px solid #ddd; background: white; border-radius: 6px; cursor: pointer; }
    .spinner { width: 50px; height: 50px; border: 3px solid #f3f3f3; border-top: 3px solid #667eea; border-radius: 50%; animation: spin 1s linear infinite; margin: 0 auto 20px; }
    @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
  `]
})
export class CharactersListComponent implements OnInit {
  worldId: string | null = null;
  world: World | null = null;
  characters: Character[] = [];
  filteredCharacters: Character[] = [];
  
  loading = false;
  error: string | null = null;
  showDeleteModal = false;
  characterToDelete: Character | null = null;
  
  searchTerm = '';
  roleFilter = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private worldBuilderService: WorldBuilderService
  ) {}

  ngOnInit() {
    this.worldId = this.route.snapshot.paramMap.get('worldId') || this.route.snapshot.queryParamMap.get('worldId');
    if (this.worldId) {
      this.loadWorld();
      this.loadCharacters();
    } else {
      this.error = "No se proporcionó un ID de mundo.";
    }
  }

  loadWorld() {
    if (!this.worldId) return;
    this.worldBuilderService.getWorld(this.worldId).subscribe({
      next: (world) => this.world = world,
      error: (err) => console.error('Error loading world:', err)
    });
  }

  loadCharacters() {
    if (!this.worldId) return;
    this.loading = true;
    this.error = null;
    this.worldBuilderService.getWorldCharacters(this.worldId).subscribe({
      next: (characters) => {
        this.characters = characters;
        this.filterCharacters();
        this.loading = false;
      },
      error: (err) => {
        console.error('Error loading characters:', err);
        this.error = 'Error al cargar los personajes';
        this.loading = false;
      }
    });
  }

  filterCharacters() {
    this.filteredCharacters = this.characters.filter(char => {
      const matchesSearch = this.searchTerm === '' || 
        char.name.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        char.profile?.archetype?.toLowerCase().includes(this.searchTerm.toLowerCase());
      
      const matchesRole = this.roleFilter === '' || char.profile?.role === this.roleFilter;
      return matchesSearch && matchesRole;
    });
  }

  getPersonalityTraits(character: Character): {label: string, value: number, color: string}[] {
    return [
      { label: 'Apertura', value: character.personality?.openness || 0.5, color: '#3498db' },
      { label: 'Responsabilidad', value: character.personality?.conscientiousness || 0.5, color: '#2ecc71' },
      { label: 'Extraversión', value: character.personality?.extraversion || 0.5, color: '#f1c40f' },
      { label: 'Amabilidad', value: character.personality?.agreeableness || 0.5, color: '#9b59b6' },
      { label: 'Neuroticismo', value: character.personality?.neuroticism || 0.5, color: '#e74c3c' }
    ];
  }

  getTopEmotions(character: Character): {name: string, value: number}[] {
    if (!character.current_emotional_state) return [];
    return Object.entries(character.current_emotional_state)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 3);
  }

  getTopAbilities(character: Character): {name: string, value: number}[] {
    if (!character.narrative_abilities) return [];
    return Object.entries(character.narrative_abilities)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 3);
  }

  getEmotionColor(emotion: string): string {
    const colors: {[key: string]: string} = {
      joy: '#f1c40f', sadness: '#3498db', fear: '#9b59b6', anger: '#e74c3c',
      surprise: '#e67e22', trust: '#2ecc71', anticipation: '#f39c12'
    };
    return colors[emotion] || '#95a5a6';
  }

  getAvatarGradient(character: Character): string {
    const role = character.profile?.role;
    switch(role) {
      case 'protagonist': return 'linear-gradient(135deg, #f1c40f, #f39c12)';
      case 'antagonist': return 'linear-gradient(135deg, #e74c3c, #c0392b)';
      case 'mentor': return 'linear-gradient(135deg, #3498db, #2980b9)';
      default: return 'linear-gradient(135deg, #667eea, #764ba2)';
    }
  }

  getRoleClass(role: string): string { return role || ''; }

  createCharacter() {
    this.router.navigate(['/admin/characters/new'], { queryParams: { worldId: this.worldId } });
  }

  viewCharacter(id: string) { this.router.navigate(['/admin/characters', id]); }

  editCharacter(id: string) { this.router.navigate(['/admin/characters', id, 'edit']); }

  viewRelationships(character: Character) { console.log('View relationships', character); }

  viewTimeline(character: Character) { this.router.navigate(['/admin/timeline', this.worldId], { queryParams: { character: character.id } }); }

  deleteCharacter(id: string) {
    this.characterToDelete = this.characters.find(c => c.id === id) || null;
    this.showDeleteModal = true;
  }

  confirmDelete() {
    if (this.characterToDelete?.id) {
      this.worldBuilderService.deleteCharacter(this.characterToDelete.id).subscribe({
        next: () => {
          this.showDeleteModal = false;
          this.loadCharacters();
        },
        error: (err) => {
          console.error('Error deleting character:', err);
          this.showDeleteModal = false;
        }
      });
    }
  }

  goBack() {
    if (this.worldId) this.router.navigate(['/admin/worlds', this.worldId]);
    else this.router.navigate(['/admin/worlds']);
  }
}
