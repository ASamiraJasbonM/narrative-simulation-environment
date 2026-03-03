// frontend/src/app/admin/pages/characters/character-detail/character-detail.component.ts
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, FormGroup, FormArray, Validators } from '@angular/forms';
import { WorldBuilderService } from '../../../services/world-builder.service';
import { Character } from '../../../models/character.model';
import { World } from '../../../models/world.model';

@Component({
  standalone: false,
  selector: 'app-character-detail',
  template: `
    <div class="character-detail-container">
      <!-- Header -->
      <div class="header">
        <div class="header-left">
          <button class="btn-back" (click)="goBack()">
            <i class="fas fa-arrow-left"></i> Volver
          </button>
          <h1>{{isEditMode ? '✏️ Editar Personaje' : '👤 Crear Nuevo Personaje'}}</h1>
        </div>
        <div class="actions">
          <button class="btn-secondary" (click)="goBack()">Cancelar</button>
          <button class="btn-primary" (click)="saveCharacter()" [disabled]="!characterForm.valid || saving">
            <i class="fas" [class.fa-save]="!saving" [class.fa-spinner]="saving"></i>
            {{saving ? 'Guardando...' : 'Guardar Personaje'}}
          </button>
        </div>
      </div>

      <!-- Loading State -->
      <div *ngIf="loading" class="loading-state">
        <div class="spinner"></div>
        <p>Cargando...</p>
      </div>

      <!-- Error State -->
      <div *ngIf="error" class="error-state">
        <i class="fas fa-exclamation-triangle"></i>
        <p>{{error}}</p>
        <button class="btn-primary" (click)="error = null">Entendido</button>
      </div>

      <!-- Botón de Debug en la esquina -->
      <button class="btn-debug-toggle" (click)="showDebug = !showDebug">
        <i class="fas" [class.fa-bug]="!showDebug" [class.fa-eye-slash]="showDebug"></i>
        {{showDebug ? 'Ocultar Inspector' : 'Inspeccionar Datos'}}
      </button>

      <!-- Panel de Debug -->
      <div class="debug-inspector" *ngIf="showDebug">
        <div class="inspector-header">
          <h3>🔍 Inspector de Datos en Tiempo Real</h3>
          <span class="status-badge" [class.valid]="characterForm.valid" [class.invalid]="characterForm.invalid">
            Estado: {{characterForm.status}}
          </span>
        </div>
        <div class="inspector-content">
          <div class="inspector-section">
            <h4>Variables de Contexto</h4>
            <ul>
              <li><strong>World ID:</strong> {{worldId || '❌ NO DETECTADO'}}</li>
              <li><strong>Character ID:</strong> {{characterId || 'Nuevos'}}</li>
              <li><strong>Edit Mode:</strong> {{isEditMode}}</li>
            </ul>
          </div>
          
          <div class="inspector-section">
            <h4>Errores de Validación</h4>
            <div class="error-list" *ngIf="getFormValidationErrors().length > 0; else noErrors">
              <div class="error-item" *ngFor="let err of getFormValidationErrors()">
                <strong>{{err.control}}:</strong> {{err.error}}
              </div>
            </div>
            <ng-template #noErrors><p class="success-msg">✅ ¡Formulario válido y completo!</p></ng-template>
          </div>

          <div class="inspector-section">
            <h4>JSON que se enviará al Servidor</h4>
            <pre>{{getPreviewPayload() | json}}</pre>
          </div>
        </div>
      </div>

      <!-- Formulario -->
      <div *ngIf="!loading && !error" class="character-form-container">
        <form [formGroup]="characterForm" class="character-form">
          <!-- Pestañas -->
          <div class="tabs">
            <button type="button" [class.active]="activeTab === 'basic'" (click)="activeTab = 'basic'">
              <i class="fas fa-info-circle"></i> Básico
            </button>
            <button type="button" [class.active]="activeTab === 'personality'" (click)="activeTab = 'personality'">
              <i class="fas fa-brain"></i> Personalidad
            </button>
            <button type="button" [class.active]="activeTab === 'emotional'" (click)="activeTab = 'emotional'">
              <i class="fas fa-heart"></i> Estado Emocional
            </button>
            <button type="button" [class.active]="activeTab === 'appearance'" (click)="activeTab = 'appearance'">
              <i class="fas fa-user"></i> Apariencia
            </button>
            <button type="button" [class.active]="activeTab === 'abilities'" (click)="activeTab = 'abilities'">
              <i class="fas fa-star"></i> Habilidades
            </button>
          </div>

          <!-- Pestaña Básico -->
          <div class="tab-content" *ngIf="activeTab === 'basic'">
            
            <!-- Selector de Mundo (Solo si no viene en URL) -->
            <div class="form-group" *ngIf="!isEditMode">
              <label>Conectar a un Mundo *</label>
              <select (change)="onWorldChange($event)" [value]="worldId || ''">
                <option value="">-- Selecciona un Mundo --</option>
                <option *ngFor="let world of worlds" [value]="world.id">{{world.name}} ({{world.genre}})</option>
              </select>
              <small *ngIf="worldId" class="success-msg">Conectado al mundo: {{worldId}}</small>
            </div>

            <div class="form-group">
              <label>Nombre del Personaje *</label>
              <input type="text" formControlName="name" placeholder="Ej: Kaelen, Lyra, Thorn...">
            </div>

            <div class="form-row">
              <div class="form-group">
                <label>Rol *</label>
                <select formControlName="role">
                  <option value="protagonist">Protagonista</option>
                  <option value="antagonist">Antagonista</option>
                  <option value="mentor">Mentor</option>
                  <option value="sidekick">Aliado</option>
                  <option value="love_interest">Interés Romántico</option>
                  <option value="villain">Villano</option>
                  <option value="neutral">Neutral</option>
                </select>
              </div>

              <div class="form-group">
                <label>Arquetipo</label>
                <input type="text" formControlName="archetype" placeholder="Ej: El Héroe, La Sabia, El Tramposo...">
              </div>
            </div>

            <div class="form-group">
              <label>Historia de fondo</label>
              <textarea formControlName="backstory" rows="4" placeholder="¿Cuál es la historia de este personaje?"></textarea>
            </div>

            <div class="form-group">
              <label>Motivación</label>
              <textarea formControlName="motivation" rows="2" placeholder="¿Qué impulsa a este personaje?"></textarea>
            </div>

            <div class="form-group">
              <label>Miedos</label>
              <div class="tags-input">
                <div *ngFor="let fear of getFears(); let i = index" class="tag">
                  {{fear}} <i class="fas fa-times" (click)="removeFear(i)"></i>
                </div>
                <input #fearInput type="text" placeholder="Añadir miedo..." (keyup.enter)="addFear(fearInput.value); fearInput.value=''">
              </div>
            </div>

            <div class="form-group">
              <label>Deseos</label>
              <div class="tags-input">
                <div *ngFor="let desire of getDesires(); let i = index" class="tag">
                  {{desire}} <i class="fas fa-times" (click)="removeDesire(i)"></i>
                </div>
                <input #desireInput type="text" placeholder="Añadir deseo..." (keyup.enter)="addDesire(desireInput.value); desireInput.value=''">
              </div>
            </div>

            <div class="form-group">
              <label>Secretos</label>
              <div class="tags-input">
                <div *ngFor="let secret of getSecrets(); let i = index" class="tag">
                  {{secret}} <i class="fas fa-times" (click)="removeSecret(i)"></i>
                </div>
                <input #secretInput type="text" placeholder="Añadir secreto..." (keyup.enter)="addSecret(secretInput.value); secretInput.value=''">
              </div>
            </div>
          </div>

          <!-- Pestaña Personalidad -->
          <div class="tab-content" *ngIf="activeTab === 'personality'">
            <div formGroupName="personality" class="sliders-grid">
              <div class="slider-item" *ngFor="let trait of personalityKeys">
                <label>{{trait | titlecase}}</label>
                <input type="range" [formControlName]="trait" min="0" max="1" step="0.01">
                <span>{{characterForm.get('personality.' + trait)?.value | number:'1.2-2'}}</span>
              </div>
            </div>
          </div>

          <!-- Pestaña Emocional -->
          <div class="tab-content" *ngIf="activeTab === 'emotional'">
            <div formGroupName="current_emotional_state" class="sliders-grid">
              <div class="slider-item" *ngFor="let emotion of emotionKeys">
                <label>{{emotion | titlecase}}</label>
                <input type="range" [formControlName]="emotion" min="0" max="100" step="1">
                <span>{{characterForm.get('current_emotional_state.' + emotion)?.value}}%</span>
              </div>
            </div>
          </div>

          <!-- Pestaña Apariencia -->
          <div class="tab-content" *ngIf="activeTab === 'appearance'">
            <div formGroupName="appearance">
              <div class="form-row">
                <div class="form-group">
                  <label>Edad Aparente</label>
                  <input type="text" formControlName="age_appearance">
                </div>
                <div class="form-group">
                  <label>Altura</label>
                  <select formControlName="height">
                    <option value="short">Bajo</option>
                    <option value="average">Promedio</option>
                    <option value="tall">Alto</option>
                    <option value="very_tall">Muy Alto</option>
                  </select>
                </div>
              </div>
              <div class="form-row">
                <div class="form-group">
                  <label>Complexión</label>
                  <select formControlName="build">
                    <option value="slim">Delgado</option>
                    <option value="athletic">Atlético</option>
                    <option value="heavy">Robusto</option>
                    <option value="delicate">Delicado</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          <!-- Pestaña Habilidades -->
          <div class="tab-content" *ngIf="activeTab === 'abilities'">
             <p>Gestiona las habilidades narrativas del personaje.</p>
             <div class="form-group">
                <label>Nueva Habilidad</label>
                <div class="form-row">
                  <input #abilityName type="text" placeholder="Nombre (ej: Magia)">
                  <input #abilityValue type="number" min="0" max="100" value="50">
                  <button type="button" (click)="addAbility(abilityName.value, abilityValue.value); abilityName.value=''">Añadir</button>
                </div>
             </div>
             <div class="tags-input">
                <div *ngFor="let ability of getAbilitiesKeys(); let i = index" class="tag">
                  {{ability}}: {{characterForm.get('narrative_abilities.' + ability)?.value}}
                  <i class="fas fa-times" (click)="removeAbility(ability)"></i>
                </div>
             </div>
          </div>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .character-detail-container { padding: 20px; }
    .header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 30px; }
    .header-left { display: flex; align-items: center; gap: 20px; }
    .btn-back { padding: 8px 16px; background: none; border: 1px solid #ddd; border-radius: 6px; cursor: pointer; }
    .actions { display: flex; gap: 10px; }
    .btn-primary { padding: 10px 24px; background: #3498db; color: white; border: none; border-radius: 8px; cursor: pointer; }
    .btn-secondary { padding: 10px 24px; background: #95a5a6; color: white; border: none; border-radius: 8px; cursor: pointer; }
    .character-form { background: white; border-radius: 12px; padding: 30px; box-shadow: 0 2px 10px rgba(0,0,0,0.05); }
    .tabs { display: flex; gap: 10px; margin-bottom: 30px; border-bottom: 2px solid #ecf0f1; padding-bottom: 10px; overflow-x: auto; }
    .tabs button { padding: 10px 20px; background: none; border: none; cursor: pointer; font-size: 1rem; color: #7f8c8d; border-radius: 8px; transition: all 0.3s; white-space: nowrap; }
    .tabs button.active { background: #3498db; color: white; }
    .form-group { margin-bottom: 20px; }
    .form-group label { display: block; margin-bottom: 8px; font-weight: 600; color: #2c3e50; }
    .form-group input, .form-group select, .form-group textarea { width: 100%; padding: 12px; border: 2px solid #e0e0e0; border-radius: 8px; font-size: 1rem; }
    .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
    .sliders-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 20px; }
    .slider-item { background: #f8f9fa; padding: 15px; border-radius: 8px; }
    .tags-input { display: flex; flex-wrap: wrap; gap: 8px; border: 2px solid #e0e0e0; padding: 10px; border-radius: 8px; min-height: 50px; }
    .tag { background: #3498db; color: white; padding: 5px 12px; border-radius: 20px; display: flex; align-items: center; gap: 8px; font-size: 0.9rem; }
    .tag i { cursor: pointer; }
    .spinner { width: 50px; height: 50px; border: 3px solid #f3f3f3; border-top: 3px solid #3498db; border-radius: 50%; animation: spin 1s linear infinite; margin: 40px auto; }
    @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }

    /* Estilos del Inspector */
    .btn-debug-toggle {
      position: fixed;
      bottom: 20px;
      right: 20px;
      z-index: 1001;
      padding: 10px 20px;
      background: #2c3e50;
      color: white;
      border: none;
      border-radius: 30px;
      cursor: pointer;
      box-shadow: 0 4px 10px rgba(0,0,0,0.3);
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .debug-inspector {
      position: fixed;
      bottom: 80px;
      right: 20px;
      width: 400px;
      max-height: 70vh;
      background: #1e2b3a;
      color: #ecf0f1;
      border-radius: 12px;
      z-index: 1000;
      display: flex;
      flex-direction: column;
      box-shadow: 0 10px 30px rgba(0,0,0,0.5);
      overflow: hidden;
      border: 1px solid #34495e;
    }

    .inspector-header {
      padding: 15px;
      background: #2c3e50;
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 1px solid #34495e;
    }

    .inspector-header h3 { margin: 0; font-size: 1rem; }

    .status-badge {
      padding: 4px 10px;
      border-radius: 20px;
      font-size: 0.8rem;
      font-weight: bold;
    }

    .status-badge.valid { background: #27ae60; }
    .status-badge.invalid { background: #e74c3c; }

    .inspector-content {
      padding: 20px;
      overflow-y: auto;
      flex: 1;
    }

    .inspector-section { margin-bottom: 20px; }
    .inspector-section h4 { 
      color: #3498db; 
      border-bottom: 1px solid #34495e; 
      padding-bottom: 5px; 
      margin-bottom: 10px;
      font-size: 0.9rem;
    }

    .inspector-section pre {
      background: #0f1a24;
      padding: 10px;
      border-radius: 6px;
      font-size: 0.8rem;
      white-space: pre-wrap;
    }

    .error-list { color: #ff7675; }
    .error-item { margin-bottom: 5px; font-size: 0.85rem; }
    .success-msg { color: #55efc4; font-weight: bold; }
  `]
})
export class CharacterDetailComponent implements OnInit {
  worldId: string | null = null;
  characterId: string | null = null;
  isEditMode = false;
  loading = false;
  saving = false;
  error: string | null = null;
  showDebug = false;
  activeTab = 'basic';
  characterForm: FormGroup;
  
  worlds: World[] = []; // Para el selector manual

  personalityKeys = ['openness', 'conscientiousness', 'extraversion', 'agreeableness', 'neuroticism'];
  emotionKeys = ['joy', 'sadness', 'fear', 'anger', 'surprise', 'trust', 'anticipation'];

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private worldBuilderService: WorldBuilderService
  ) {
    this.characterForm = this.createForm();
  }

  ngOnInit() {
    this.characterId = this.route.snapshot.paramMap.get('id');
    this.worldId = this.route.snapshot.paramMap.get('worldId') || this.route.snapshot.queryParamMap.get('worldId');
    this.isEditMode = !!this.characterId && this.characterId !== 'new';

    this.loadAvailableWorlds();

    if (this.isEditMode) {
      this.loadCharacter();
    }
  }

  loadAvailableWorlds() {
    this.worldBuilderService.getWorlds().subscribe({
      next: (worlds) => this.worlds = worlds,
      error: (err) => console.error('Error al cargar mundos:', err)
    });
  }

  onWorldChange(event: any) {
    this.worldId = event.target.value;
    console.log('Mundo seleccionado manualmente:', this.worldId);
  }

  createForm(): FormGroup {
    return this.fb.group({
      name: ['', Validators.required],
      role: ['neutral', Validators.required],
      archetype: [''],
      backstory: [''],
      motivation: [''],
      fears: this.fb.array([]),
      desires: this.fb.array([]),
      secrets: this.fb.array([]),
      personality: this.fb.group({
        openness: [0.5], conscientiousness: [0.5], extraversion: [0.5], agreeableness: [0.5], neuroticism: [0.5]
      }),
      current_emotional_state: this.fb.group({
        joy: [50], sadness: [0], fear: [0], anger: [0], surprise: [0], trust: [50], anticipation: [50]
      }),
      appearance: this.fb.group({
        age_appearance: [''], hair_style: [''], hair_color: [''], eye_color: [''],
        distinctive_features: this.fb.array([]), typical_clothing: this.fb.array([]),
        height: ['average'], build: ['athletic']
      }),
      narrative_abilities: this.fb.group({})
    });
  }

  loadCharacter() {
    if (!this.characterId) return;
    this.loading = true;
    this.worldBuilderService.getCharacter(this.characterId).subscribe({
      next: (char) => {
        this.worldId = char.world || this.worldId;
        this.patchForm(char);
        this.loading = false;
      },
      error: () => this.loading = false
    });
  }

  patchForm(char: any) {
    this.setTags('fears', char.profile?.fears || []);
    this.setTags('desires', char.profile?.desires || []);
    this.setTags('secrets', char.profile?.secrets || []);
    
    this.characterForm.patchValue({
      name: char.name,
      role: char.profile?.role || 'neutral',
      archetype: char.profile?.archetype || '',
      backstory: char.profile?.backstory || '',
      motivation: char.profile?.motivation || '',
      personality: char.personality || {},
      current_emotional_state: char.current_emotional_state || {},
      appearance: {
        age_appearance: char.appearance?.age_appearance || '',
        hair_style: char.appearance?.hair_style || '',
        hair_color: char.appearance?.hair_color || '',
        eye_color: char.appearance?.eye_color || '',
        height: char.appearance?.height || 'average',
        build: char.appearance?.build || 'athletic'
      }
    });

    const abilitiesGroup = this.characterForm.get('narrative_abilities') as FormGroup;
    Object.keys(char.narrative_abilities || {}).forEach(key => {
      abilitiesGroup.addControl(key, this.fb.control(char.narrative_abilities[key]));
    });
  }

  setTags(formArrayName: string, tags: string[]) {
    const array = this.characterForm.get(formArrayName) as FormArray;
    array.clear();
    tags.forEach(t => array.push(this.fb.control(t)));
  }

  getFears() { return (this.characterForm.get('fears') as FormArray).value; }
  addFear(v: string) { if(v) (this.characterForm.get('fears') as FormArray).push(this.fb.control(v)); }
  removeFear(i: number) { (this.characterForm.get('fears') as FormArray).removeAt(i); }

  getDesires() { return (this.characterForm.get('desires') as FormArray).value; }
  addDesire(v: string) { if(v) (this.characterForm.get('desires') as FormArray).push(this.fb.control(v)); }
  removeDesire(i: number) { (this.characterForm.get('desires') as FormArray).removeAt(i); }

  getSecrets() { return (this.characterForm.get('secrets') as FormArray).value; }
  addSecret(v: string) { if(v) (this.characterForm.get('secrets') as FormArray).push(this.fb.control(v)); }
  removeSecret(i: number) { (this.characterForm.get('secrets') as FormArray).removeAt(i); }

  getAbilitiesKeys() { return Object.keys((this.characterForm.get('narrative_abilities') as FormGroup).controls); }
  addAbility(name: string, val: any) { if(name) (this.characterForm.get('narrative_abilities') as FormGroup).addControl(name, this.fb.control(val || 50)); }
  removeAbility(name: string) { (this.characterForm.get('narrative_abilities') as FormGroup).removeControl(name); }

  getFormValidationErrors() {
    const errors: any[] = [];
    Object.keys(this.characterForm.controls).forEach(key => {
      const controlErrors = this.characterForm.get(key)?.errors;
      if (controlErrors != null) {
        Object.keys(controlErrors).forEach(keyError => {
          errors.push({ control: key, error: keyError });
        });
      }
    });
    return errors;
  }

  getPreviewPayload() {
    const formVal = this.characterForm.value;
    return {
      name: formVal.name,
      world: this.worldId,
      profile: {
        role: formVal.role,
        archetype: formVal.archetype,
        fears: formVal.fears,
        desires: formVal.desires,
        secrets: formVal.secrets
      },
      personality: formVal.personality,
      current_emotional_state: formVal.current_emotional_state,
      appearance: formVal.appearance,
      narrative_abilities: formVal.narrative_abilities
    };
  }

  saveCharacter() {
    if (this.characterForm.invalid || !this.worldId) {
      this.characterForm.markAllAsTouched();
      this.error = "Por favor, completa todos los campos requeridos y selecciona un mundo.";
      return;
    }

    this.saving = true;
    this.error = null;
    const formVal = this.characterForm.value;
    
    const charData: any = {
      name: formVal.name,
      world: this.worldId,
      profile: {
        role: formVal.role,
        archetype: formVal.archetype || 'Neutral',
        backstory: formVal.backstory || '',
        motivation: formVal.motivation || '',
        fears: formVal.fears || [],
        desires: formVal.desires || [],
        secrets: formVal.secrets || []
      },
      personality: formVal.personality,
      current_emotional_state: formVal.current_emotional_state,
      appearance: {
        ...formVal.appearance,
        distinctive_features: [],
        typical_clothing: []
      },
      narrative_abilities: formVal.narrative_abilities || {},
      relationships: {} 
    };

    const obs = this.isEditMode && this.characterId
      ? this.worldBuilderService.updateCharacter(this.characterId, charData)
      : this.worldBuilderService.createCharacter(this.worldId, charData);

    obs.subscribe({
      next: () => {
        this.saving = false;
        this.goBack();
      },
      error: (err) => {
        console.error('Error al guardar personaje:', err);
        this.error = err.error?.detail || "Error al guardar el personaje. Revisa la consola.";
        this.saving = false;
      }
    });
  }

  goBack() {
    this.router.navigate(['/admin/characters'], { queryParams: { worldId: this.worldId } });
  }

  getAvatarColor(character: Character): string {
    const roleColors: any = {
      protagonist: '#f1c40f',
      antagonist: '#e74c3c',
      mentor: '#3498db',
      sidekick: '#2ecc71',
      neutral: '#95a5a6'
    };
    return roleColors[character.profile?.role] || '#95a5a6';
  }
}
