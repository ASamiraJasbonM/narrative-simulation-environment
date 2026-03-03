// frontend/src/app/admin/pages/locations/location-detail/location-detail.component.ts
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators, FormArray } from '@angular/forms';
import { WorldBuilderService } from '../../../services/world-builder.service';
import { ImageGalleryComponent } from '../../../components/image-gallery/image-gallery.component';
import { Location } from '../../../models/location.model';
import { World } from '../../../models/world.model';

@Component({
  standalone: false,
  selector: 'app-location-detail',
  template: `
    <div class="location-detail-container">
      <div class="header">
        <div class="header-left">
          <button class="btn-back" (click)="goBack()">
            <i class="fas fa-arrow-left"></i> Volver
          </button>
          <h1>{{isEditMode ? '✏️ Editar Lugar' : '🏞️ Crear Nuevo Lugar'}}</h1>
        </div>
        <div class="actions">
          <button class="btn-secondary" (click)="goBack()">Cancelar</button>
          <button class="btn-primary" (click)="saveLocation()" [disabled]="!locationForm.valid || saving">
            <i class="fas" [class.fa-save]="!saving" [class.fa-spinner]="saving"></i>
            {{saving ? 'Guardando...' : 'Guardar Lugar'}}
          </button>
        </div>
      </div>

      <div *ngIf="error" class="error-state">
        <i class="fas fa-exclamation-triangle"></i>
        <p>{{error}}</p>
        <button class="btn-primary" (click)="error = null">Entendido</button>
      </div>

      <form [formGroup]="locationForm" class="location-form">
        <div class="tabs">
          <button type="button" [class.active]="activeTab === 'basic'" (click)="activeTab = 'basic'">General</button>
          <button type="button" [class.active]="activeTab === 'emotional'" (click)="activeTab = 'emotional'">Aura Emocional</button>
          <button type="button" [class.active]="activeTab === 'visual'" (click)="activeTab = 'visual'">Estilo Visual</button>
          <button type="button" [class.active]="activeTab === 'images'" (click)="activeTab = 'images'" *ngIf="isEditMode">Imágenes</button>
        </div>

        <!-- Pestaña General -->
        <div class="tab-content" *ngIf="activeTab === 'basic'">
          <div class="form-group" *ngIf="!isEditMode">
            <label>Mundo *</label>
            <select (change)="onWorldChange($event)" [value]="worldId || ''">
              <option value="">-- Selecciona un Mundo --</option>
              <option *ngFor="let world of worlds" [value]="world.id">{{world.name}}</option>
            </select>
          </div>

          <div class="form-group">
            <label>Nombre del Lugar *</label>
            <input type="text" formControlName="name" placeholder="Ej: El Bosque de los Susurros">
          </div>

          <div class="form-group">
            <label>Descripción</label>
            <textarea formControlName="description" rows="4"></textarea>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label>Importancia Narrativa (1-10)</label>
              <input type="range" formControlName="importance" min="1" max="10">
              <span>{{locationForm.get('importance')?.value}}</span>
            </div>
            <div class="form-group checkbox-group">
              <label>
                <input type="checkbox" formControlName="is_discovered"> Lugar Descubierto
              </label>
            </div>
          </div>
        </div>

        <!-- Pestaña Emocional -->
        <div class="tab-content" *ngIf="activeTab === 'emotional'">
          <h3>⚡ Modificadores de Emociones</h3>
          <p>Define cómo este lugar altera el estado de ánimo de quienes lo visitan (1.0 = normal).</p>
          
          <div formGroupName="emotional_modifiers" class="modifiers-grid">
            <div *ngFor="let emotion of emotions" class="modifier-item">
              <label>{{emotion | titlecase}}</label>
              <input type="number" [formControlName]="emotion" step="0.1" min="0" max="3">
            </div>
          </div>
        </div>

        <!-- Pestaña Visual -->
        <div class="tab-content" *ngIf="activeTab === 'visual'">
          <div formGroupName="visual_subpalette">
            <div class="form-group">
              <label>Iluminación</label>
              <select formControlName="lighting_modifier">
                <option value="natural">Natural</option>
                <option value="dim">Tenue</option>
                <option value="bright">Brillante</option>
                <option value="neon">Neón</option>
                <option value="dark">Oscuro</option>
              </select>
            </div>

            <div class="form-group">
              <label>Efectos Especiales</label>
              <div class="effects-grid">
                <label *ngFor="let effect of availableEffects">
                  <input type="checkbox" [checked]="hasEffect(effect)" (change)="toggleEffect(effect)">
                  {{effect | titlecase}}
                </label>
              </div>
            </div>
          </div>
        </div>

        <!-- Pestaña Imágenes -->
        <div class="tab-content" *ngIf="activeTab === 'images'">
          <app-image-gallery [locationId]="locationId!"></app-image-gallery>
        </div>
      </form>
    </div>
  `,
  styles: [`
    .location-detail-container { padding: 20px; }
    .header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 30px; }
    .btn-back { padding: 8px 16px; background: none; border: 1px solid #ddd; border-radius: 6px; cursor: pointer; }
    .actions { display: flex; gap: 10px; }
    .location-form { background: white; border-radius: 12px; padding: 30px; box-shadow: 0 2px 10px rgba(0,0,0,0.05); }
    .tabs { display: flex; gap: 10px; margin-bottom: 30px; border-bottom: 2px solid #ecf0f1; }
    .tabs button { padding: 10px 20px; background: none; border: none; cursor: pointer; border-radius: 8px; }
    .tabs button.active { background: #2ecc71; color: white; }
    .form-group { margin-bottom: 20px; }
    .form-group label { display: block; margin-bottom: 8px; font-weight: 600; }
    .form-group input, .form-group select, .form-group textarea { width: 100%; padding: 12px; border: 2px solid #e0e0e0; border-radius: 8px; }
    .modifiers-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 15px; }
    .modifier-item { background: #f8f9fa; padding: 10px; border-radius: 8px; }
    .effects-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
    .error-state { background: #fff5f5; color: #c53030; padding: 15px; border-radius: 8px; margin-bottom: 20px; display: flex; align-items: center; gap: 10px; }
  `]
})
export class LocationDetailComponent implements OnInit {
  worldId: string | null = null;
  locationId: string | null = null;
  isEditMode = false;
  loading = false;
  saving = false;
  activeTab = 'basic';
  error: string | null = null;
  
  worlds: World[] = [];
  emotions = ['joy', 'sadness', 'fear', 'anger', 'surprise', 'trust', 'anticipation'];
  availableEffects = ['fog', 'rain', 'shadows', 'glow', 'sparkles', 'wind', 'dust'];
  
  locationForm: FormGroup;

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private worldBuilderService: WorldBuilderService
  ) {
    this.locationForm = this.createForm();
  }

  ngOnInit() {
    this.locationId = this.route.snapshot.paramMap.get('id');
    this.worldId = this.route.snapshot.paramMap.get('worldId') || this.route.snapshot.queryParamMap.get('worldId');
    this.isEditMode = !!this.locationId && this.locationId !== 'new';

    this.loadAvailableWorlds();
    if (this.isEditMode) this.loadLocation();
  }

  createForm(): FormGroup {
    return this.fb.group({
      name: ['', Validators.required],
      description: [''],
      importance: [5],
      is_discovered: [true],
      emotional_modifiers: this.fb.group({
        joy: [1.0], sadness: [1.0], fear: [1.0], anger: [1.0], surprise: [1.0], trust: [1.0], anticipation: [1.0]
      }),
      visual_subpalette: this.fb.group({
        dominant_colors: [[]],
        lighting_modifier: ['natural'],
        special_effects: [[]]
      })
    });
  }

  loadAvailableWorlds() {
    this.worldBuilderService.getWorlds().subscribe(ws => this.worlds = ws);
  }

  loadLocation() {
    if (!this.locationId) return;
    this.loading = true;
    this.worldBuilderService.getLocation(this.locationId).subscribe({
      next: (loc: any) => {
        this.worldId = loc.world;
        this.locationForm.patchValue(loc);
        this.loading = false;
      },
      error: () => this.loading = false
    });
  }

  onWorldChange(e: any) { this.worldId = e.target.value; }

  hasEffect(effect: string): boolean {
    const effects = this.locationForm.get('visual_subpalette.special_effects')?.value || [];
    return effects.includes(effect);
  }

  toggleEffect(effect: string) {
    const control = this.locationForm.get('visual_subpalette.special_effects');
    const current = control?.value || [];
    if (current.includes(effect)) {
      control?.setValue(current.filter((e: string) => e !== effect));
    } else {
      control?.setValue([...current, effect]);
    }
  }

  saveLocation() {
    if (this.locationForm.invalid || !this.worldId) return;
    this.saving = true;
    const data = this.locationForm.value;
    data.world = this.worldId;

    const obs = this.isEditMode && this.locationId
      ? this.worldBuilderService.updateLocation(this.locationId, data)
      : this.worldBuilderService.createLocation(this.worldId, data);

    obs.subscribe({
      next: () => { this.saving = false; this.goBack(); },
      error: (err) => { this.error = "Error al guardar el lugar"; this.saving = false; }
    });
  }

  goBack() {
    this.router.navigate(['/admin/locations'], { queryParams: { worldId: this.worldId } });
  }
}
