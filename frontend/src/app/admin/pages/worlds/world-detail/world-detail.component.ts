// frontend/src/app/admin/pages/worlds/world-detail/world-detail.component.ts
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, FormGroup, FormArray, Validators } from '@angular/forms';
import { WorldBuilderService } from '../../../services/world-builder.service';
import { World } from '../../../models/world.model';
import { Character } from '../../../models/character.model';

@Component({
  standalone: false,
  selector: 'app-world-detail',
  template: `
    <div class="world-detail-container">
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

      <!-- Main Content -->
      <div *ngIf="!loading && !error">
        <div class="header">
          <h1>{{isEditMode ? '✏️ Editar Mundo: ' + worldForm.get('name')?.value : '🌍 Crear Nuevo Mundo'}}</h1>
          <div class="actions">
            <button class="btn-secondary" (click)="goBack()">
              <i class="fas fa-times"></i> Cancelar
            </button>
            <button class="btn-primary" (click)="saveWorld()" [disabled]="!worldForm.valid || saving">
              <i class="fas" [class.fa-save]="!saving" [class.fa-spinner]="saving"></i>
              {{saving ? 'Guardando...' : 'Guardar Mundo'}}
            </button>
          </div>
        </div>

        <form [formGroup]="worldForm" class="world-form">
          <!-- Pestañas de navegación -->
          <div class="tabs">
            <button type="button" [class.active]="activeTab === 'basic'" (click)="activeTab = 'basic'">
              <i class="fas fa-info-circle"></i> Básico
            </button>
            <button type="button" [class.active]="activeTab === 'emotional'" (click)="activeTab = 'emotional'">
              <i class="fas fa-heartbeat"></i> Emociones
            </button>
            <button type="button" [class.active]="activeTab === 'narrative'" (click)="activeTab = 'narrative'">
              <i class="fas fa-book"></i> Narrativa
            </button>
            <button type="button" [class.active]="activeTab === 'visual'" (click)="activeTab = 'visual'">
              <i class="fas fa-palette"></i> Visual
            </button>
            <button type="button" [class.active]="activeTab === 'characters'" (click)="activeTab = 'characters'">
              <i class="fas fa-users"></i> Personajes
            </button>
          </div>

          <!-- Pestaña: Información Básica -->
          <div class="tab-content" *ngIf="activeTab === 'basic'">
            <div class="form-group">
              <label>Nombre del Mundo *</label>
              <input type="text" formControlName="name" placeholder="Ej: Noctaris, Lunaris, Aethelgard...">
              <div class="error-message" *ngIf="worldForm.get('name')?.invalid && worldForm.get('name')?.touched">
                El nombre es requerido
              </div>
            </div>

            <div class="form-group">
              <label>Género *</label>
              <select formControlName="genre">
                <option value="">Selecciona un género</option>
                <option value="Dark Fantasy">🌑 Dark Fantasy</option>
                <option value="Light Fantasy">🌞 Light Fantasy</option>
                <option value="Cyberpunk">🤖 Cyberpunk</option>
                <option value="Mystery">🔮 Misterio</option>
                <option value="Romance">💕 Romance</option>
                <option value="Horror">👻 Horror</option>
                <option value="Science Fiction">🚀 Ciencia Ficción</option>
              </select>
            </div>

            <div class="form-group">
              <label>Descripción *</label>
              <textarea formControlName="description" rows="5" 
                        placeholder="Describe la esencia, atmósfera y características únicas de tu mundo..."></textarea>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label>Nivel de Magia</label>
                <div class="range-input">
                  <input type="range" formControlName="magic_level" min="0" max="100">
                  <span class="range-value">{{worldForm.get('magic_level')?.value || 0}}%</span>
                </div>
              </div>
            </div>
          </div>

          <!-- Pestaña: Física Emocional -->
          <div class="tab-content" *ngIf="activeTab === 'emotional'">
            <h3>⚡ Multiplicadores Emocionales</h3>
            <div formGroupName="emotional_physics">
              <div class="form-group">
                <label>Atmósfera Base</label>
                <select formControlName="base_atmosphere">
                  <option value="neutral">⚪ Neutral</option>
                  <option value="oppressive">🌑 Opresiva</option>
                  <option value="hopeful">🌞 Esperanzadora</option>
                  <option value="melancholic">🌧️ Melancólica</option>
                  <option value="mysterious">🔮 Misteriosa</option>
                </select>
              </div>

              <div formGroupName="emotional_multipliers" class="multipliers-grid">
                <div *ngFor="let emotion of emotions" class="multiplier-item">
                  <label>{{emotion | titlecase}}</label>
                  <div class="range-input">
                    <input type="range" [formControlName]="emotion" min="0" max="3" step="0.1">
                    <span class="value">x{{getEmotionalMultiplier(emotion) | number:'1.1-1'}}</span>
                  </div>
                  <div class="multiplier-effect" [class.positive]="getEmotionalMultiplier(emotion) > 1" 
                       [class.negative]="getEmotionalMultiplier(emotion) < 1">
                    {{getMultiplierEffect(emotion)}}
                  </div>
                </div>
              </div>

              <div class="form-group">
                <label>Tasa de Decaimiento Emocional</label>
                <div class="range-input">
                  <input type="range" formControlName="emotional_decay_rate" min="0" max="0.5" step="0.01">
                  <span class="value">{{worldForm.get('emotional_physics.emotional_decay_rate')?.value | number:'1.2-2'}}</span>
                </div>
              </div>

              <div class="physics-preview">
                <h4>Vista Previa</h4>
                <div class="preview-chart">
                  <div *ngFor="let emotion of emotions" class="preview-bar">
                    <div class="bar-label">{{emotion}}</div>
                    <div class="bar-container">
                      <div class="bar" 
                           [style.width.%]="(getEmotionalMultiplier(emotion) / 3) * 100"
                           [style.background]="getEmotionColor(emotion)">
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Pestaña: Reglas Narrativas -->
          <div class="tab-content" *ngIf="activeTab === 'narrative'">
            <div formGroupName="narrative_rules">
              <h3>📖 Reglas de la Narrativa</h3>
              <div class="form-group">
                <label>Ritmo Narrativo</label>
                <select formControlName="narrative_pacing">
                  <option value="slow_burn">🐢 Lento</option>
                  <option value="balanced">⚖️ Balanceado</option>
                  <option value="fast_paced">⚡ Rápido</option>
                </select>
              </div>
              <div class="form-group">
                <label>Tono Consistente</label>
                <input type="text" formControlName="tone_consistency" placeholder="Ej: trágico, épico...">
              </div>
              <div class="form-group">
                <label>Giros Permitidos</label>
                <div class="tags-input">
                  <div *ngFor="let twist of getAllowedTwists(); let i = index" class="tag">
                    {{twist}} <i class="fas fa-times" (click)="removeAllowedTwist(i)"></i>
                  </div>
                  <input #twistInput type="text" placeholder="Enter para añadir..." (keyup.enter)="addAllowedTwist(twistInput.value); twistInput.value=''">
                </div>
              </div>
              <div class="form-group">
                <label>Elementos Prohibidos</label>
                <div class="tags-input">
                  <div *ngFor="let element of getForbiddenElements(); let i = index" class="tag forbidden">
                    {{element}} <i class="fas fa-times" (click)="removeForbiddenElement(i)"></i>
                  </div>
                  <input #forbiddenInput type="text" placeholder="Enter para añadir..." (keyup.enter)="addForbiddenElement(forbiddenInput.value); forbiddenInput.value=''">
                </div>
              </div>
            </div>
          </div>

          <!-- Pestaña: Visual -->
          <div class="tab-content" *ngIf="activeTab === 'visual'">
            <div formGroupName="visual_style">
              <h3>🎨 Configuración Visual</h3>
              <div class="form-group">
                <label>Estilo de Arte</label>
                <select formControlName="art_style">
                  <option value="anime">Anime</option>
                  <option value="realistic">Realista</option>
                  <option value="watercolor">Acuarela</option>
                  <option value="pixel_art">Pixel Art</option>
                </select>
              </div>
              <div class="form-group">
                <label>Paleta de Colores</label>
                <div class="color-palette">
                  <div *ngFor="let color of getColorPalette(); let i = index" class="color-item">
                    <input type="color" [value]="color" (change)="updateColorPalette(i, $event)">
                    <button type="button" class="remove-color" (click)="removeColor(i)">×</button>
                  </div>
                  <button type="button" class="add-color" (click)="addColor()">+</button>
                </div>
              </div>
            </div>
          </div>

          <!-- Pestaña: Personajes -->
          <div class="tab-content" *ngIf="activeTab === 'characters'">
            <div class="characters-preview">
              <div class="preview-header">
                <h3>👥 Personajes del Mundo</h3>
                <button class="btn-small" *ngIf="worldId" (click)="goToCreateCharacter()">
                  <i class="fas fa-plus"></i> Nuevo Personaje
                </button>
              </div>
              <div class="characters-grid">
                <div *ngFor="let character of characters" class="character-mini-card" (click)="goToCharacter(character.id!)">
                  <div class="character-avatar">
                    <i class="fas fa-user-circle fa-3x" [style.color]="getAvatarColor(character)"></i>
                  </div>
                  <div class="character-info">
                    <h4>{{character.name}}</h4>
                    <span class="role">{{character.profile.role | titlecase}}</span>
                  </div>
                </div>
                <div *ngIf="characters.length === 0" class="empty-state">
                  <p>No hay personajes aún.</p>
                </div>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .world-detail-container { padding: 20px; }
    .header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 30px; background: white; padding: 20px; border-radius: 12px; box-shadow: 0 2px 10px rgba(0,0,0,0.05); }
    .btn-primary { background: #3498db; color: white; padding: 12px 24px; border: none; border-radius: 8px; cursor: pointer; }
    .btn-secondary { background: #95a5a6; color: white; padding: 12px 24px; border: none; border-radius: 8px; cursor: pointer; }
    .world-form { background: white; border-radius: 12px; padding: 30px; }
    .tabs { display: flex; gap: 10px; margin-bottom: 30px; border-bottom: 2px solid #ecf0f1; }
    .tabs button { padding: 12px 24px; background: none; border: none; cursor: pointer; border-radius: 8px; }
    .tabs button.active { background: #3498db; color: white; }
    .form-group { margin-bottom: 25px; }
    .form-group label { display: block; margin-bottom: 8px; font-weight: 600; }
    .form-group input, .form-group select, .form-group textarea { width: 100%; padding: 12px; border: 2px solid #e0e0e0; border-radius: 8px; }
    .multipliers-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 20px; }
    .multiplier-item { background: #f8f9fa; padding: 15px; border-radius: 8px; }
    .tags-input { display: flex; flex-wrap: wrap; gap: 8px; padding: 10px; border: 2px solid #e0e0e0; border-radius: 8px; }
    .tag { background: #e0e0e0; padding: 5px 10px; border-radius: 20px; display: flex; align-items: center; gap: 5px; }
    .tag.forbidden { background: #f8d7da; color: #721c24; }
    .color-palette { display: flex; flex-wrap: wrap; gap: 10px; }
    .characters-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 15px; }
    .character-mini-card { background: #f8f9fa; padding: 15px; border-radius: 8px; cursor: pointer; display: flex; align-items: center; gap: 15px; }
    .spinner { width: 50px; height: 50px; border: 3px solid #f3f3f3; border-top: 3px solid #3498db; border-radius: 50%; animation: spin 1s linear infinite; margin: 40px auto; }
    @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
  `]
})
export class WorldDetailComponent implements OnInit {
  worldId: string | null = null;
  isEditMode = false;
  loading = false;
  saving = false;
  error: string | null = null;
  activeTab = 'basic';
  emotions = ['joy', 'sadness', 'fear', 'anger', 'surprise', 'trust', 'anticipation'];
  worldForm: FormGroup;
  characters: Character[] = [];

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private worldBuilderService: WorldBuilderService
  ) {
    this.worldForm = this.createForm();
  }

  ngOnInit() {
    this.worldId = this.route.snapshot.paramMap.get('id');
    this.isEditMode = !!this.worldId && this.worldId !== 'new';
    if (this.isEditMode) this.loadWorld();
  }

  createForm(): FormGroup {
    return this.fb.group({
      name: ['', Validators.required],
      description: ['', Validators.required],
      genre: ['Dark Fantasy', Validators.required],
      magic_level: [50],
      emotional_physics: this.fb.group({
        base_atmosphere: ['neutral'],
        emotional_multipliers: this.fb.group({
          joy: [1.0], sadness: [1.0], fear: [1.0], anger: [1.0], surprise: [1.0], trust: [1.0], anticipation: [1.0]
        }),
        emotional_decay_rate: [0.1]
      }),
      narrative_rules: this.fb.group({
        allowed_plot_twists: this.fb.array([]),
        forbidden_elements: this.fb.array([]),
        narrative_pacing: ['balanced'],
        tone_consistency: ['']
      }),
      visual_style: this.fb.group({
        art_style: ['anime'],
        color_palette: this.fb.array(['#2c3e50', '#3498db']),
        lighting: ['dramatic'],
        line_thickness: ['variable'],
        character_design: this.fb.group({ eye_style: ['large'], proportions: ['stylized'] })
      })
    });
  }

  loadWorld() {
    if (!this.worldId) return;
    this.loading = true;
    this.worldBuilderService.getWorld(this.worldId).subscribe({
      next: (world) => {
        this.patchFormValues(world);
        this.loadCharacters();
        this.loading = false;
      },
      error: () => { this.error = 'Error al cargar mundo'; this.loading = false; }
    });
  }

  loadCharacters() {
    if (!this.worldId) return;
    this.worldBuilderService.getWorldCharacters(this.worldId).subscribe(chars => this.characters = chars);
  }

  patchFormValues(world: World) {
    this.setAllowedTwists(world.narrative_rules?.allowed_plot_twists || []);
    this.setForbiddenElements(world.narrative_rules?.forbidden_elements || []);
    this.setColorPalette(world.visual_style?.color_palette || []);
    this.worldForm.patchValue({
      name: world.name, description: world.description, genre: world.genre,
      magic_level: world.magic_level || 50, emotional_physics: world.emotional_physics || {}
    });
  }

  getAllowedTwists() { return (this.worldForm.get('narrative_rules.allowed_plot_twists') as FormArray).value; }
  setAllowedTwists(v: string[]) {
    const arr = this.worldForm.get('narrative_rules.allowed_plot_twists') as FormArray;
    arr.clear(); v.forEach(x => arr.push(this.fb.control(x)));
  }
  addAllowedTwist(v: string) { if(v) (this.worldForm.get('narrative_rules.allowed_plot_twists') as FormArray).push(this.fb.control(v)); }
  removeAllowedTwist(i: number) { (this.worldForm.get('narrative_rules.allowed_plot_twists') as FormArray).removeAt(i); }

  getForbiddenElements() { return (this.worldForm.get('narrative_rules.forbidden_elements') as FormArray).value; }
  setForbiddenElements(v: string[]) {
    const arr = this.worldForm.get('narrative_rules.forbidden_elements') as FormArray;
    arr.clear(); v.forEach(x => arr.push(this.fb.control(x)));
  }
  addForbiddenElement(v: string) { if(v) (this.worldForm.get('narrative_rules.forbidden_elements') as FormArray).push(this.fb.control(v)); }
  removeForbiddenElement(i: number) { (this.worldForm.get('narrative_rules.forbidden_elements') as FormArray).removeAt(i); }

  getColorPalette() { return (this.worldForm.get('visual_style.color_palette') as FormArray).value; }
  setColorPalette(v: string[]) {
    const arr = this.worldForm.get('visual_style.color_palette') as FormArray;
    arr.clear(); v.forEach(x => arr.push(this.fb.control(x)));
  }
  addColor() { (this.worldForm.get('visual_style.color_palette') as FormArray).push(this.fb.control('#000000')); }
  removeColor(i: number) { (this.worldForm.get('visual_style.color_palette') as FormArray).removeAt(i); }
  updateColorPalette(i: number, e: any) { (this.worldForm.get('visual_style.color_palette') as FormArray).at(i).setValue(e.target.value); }

  getEmotionalMultiplier(e: string) { return this.worldForm.get(`emotional_physics.emotional_multipliers.${e}`)?.value || 1; }
  getMultiplierEffect(e: string) {
    const m = this.getEmotionalMultiplier(e);
    if (m > 1.5) return 'Se amplifica fuertemente';
    if (m > 1) return 'Se amplifica';
    if (m === 1) return 'Efecto neutral';
    return m > 0.5 ? 'Se atenúa' : 'Se atenúa fuertemente';
  }
  getEmotionColor(e: string) {
    const c: any = { joy: '#f1c40f', sadness: '#3498db', fear: '#9b59b6', anger: '#e74c3c', surprise: '#e67e22', trust: '#2ecc71', anticipation: '#f39c12' };
    return c[e] || '#95a5a6';
  }
  getAvatarColor(c: Character) {
    const r: any = { protagonist: '#f1c40f', antagonist: '#e74c3c', mentor: '#3498db', sidekick: '#2ecc71', neutral: '#95a5a6' };
    return r[c.profile.role] || '#95a5a6';
  }

  saveWorld() {
    if (this.worldForm.invalid) return;
    this.saving = true;
    const data = this.worldForm.value;
    const obs = this.isEditMode && this.worldId ? this.worldBuilderService.updateWorld(this.worldId, data) : this.worldBuilderService.createWorld(data);
    obs.subscribe({
      next: () => { this.saving = false; this.router.navigate(['/admin/worlds']); },
      error: () => { this.error = 'Error al guardar'; this.saving = false; }
    });
  }

  goBack() { this.router.navigate(['/admin/worlds']); }
  goToCharacter(id: string) { this.router.navigate(['/admin/characters', id]); }
  goToCreateCharacter() { this.router.navigate(['/admin/characters/new'], { queryParams: { worldId: this.worldId } }); }
}
