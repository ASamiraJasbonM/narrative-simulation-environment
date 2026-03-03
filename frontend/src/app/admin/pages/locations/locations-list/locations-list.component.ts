// frontend/src/app/admin/pages/locations/locations-list/locations-list.component.ts
import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { WorldBuilderService } from '../../../services/world-builder.service';
import { Location } from '../../../models/location.model';
import { World } from '../../../models/world.model';

@Component({
  standalone: false,
  selector: 'app-locations-list',
  template: `
    <div class="locations-list-container">
      <!-- Header -->
      <div class="header">
        <div class="header-left">
          <button class="btn-back" (click)="goBack()">
            <i class="fas fa-arrow-left"></i> Volver al Mundo
          </button>
          <h1 *ngIf="world">
            <i class="fas fa-map-marked-alt"></i> Lugares de {{world.name}}
          </h1>
        </div>
        <button class="btn-create" (click)="createLocation()">
          <i class="fas fa-plus"></i> Crear Lugar
        </button>
      </div>

      <!-- Mapa de calor de importancia -->
      <div class="world-heatmap" *ngIf="locations.length > 0">
        <h3>Mapa de Importancia Narrativa</h3>
        <div class="importance-grid">
          <div *ngFor="let location of locations" 
               class="importance-dot"
               [style.background]="getImportanceColor(location.importance)"
               [style.transform]="'scale(' + (0.5 + location.importance/20) + ')'"
               [title]="location.name + ': Importancia ' + location.importance + '/10'">
          </div>
        </div>
      </div>

      <!-- Filtros y búsqueda -->
      <div class="filters-bar">
        <div class="search-box">
          <i class="fas fa-search"></i>
          <input type="text" 
                 placeholder="Buscar lugar..." 
                 [(ngModel)]="searchTerm" 
                 (ngModelChange)="filterLocations()">
        </div>
        
        <div class="filter-options">
          <select [(ngModel)]="importanceFilter" (ngModelChange)="filterLocations()">
            <option value="0">Toda importancia</option>
            <option value="10">⭐ Importancia 10</option>
            <option value="5">⭐ Importancia 5+</option>
            <option value="1">⭐ Importancia 1+</option>
          </select>

          <select [(ngModel)]="discoveredFilter" (ngModelChange)="filterLocations()">
            <option value="all">Todos</option>
            <option value="discovered">Descubiertos</option>
            <option value="undiscovered">Ocultos</option>
          </select>
        </div>
      </div>

      <!-- Loading State -->
      <div *ngIf="loading" class="loading-state">
        <div class="spinner"></div>
        <p>Explorando lugares...</p>
      </div>

      <!-- Grid de Lugares -->
      <div *ngIf="!loading" class="locations-grid">
        <div *ngFor="let location of filteredLocations" 
             class="location-card"
             [class.important]="location.importance >= 8"
             [class.discovered]="location.is_discovered"
             (click)="viewLocation(location.id!)">
          
          <div class="card-header" [style.background]="getLocationGradient(location)">
            <div class="location-importance">
              <span class="importance-badge">⭐ {{location.importance}}/10</span>
            </div>
            <h2>{{location.name}}</h2>
          </div>

          <div class="card-body">
            <p class="description">{{location.description | slice:0:100}}...</p>

            <div class="emotional-modifiers">
              <h4>Aura Emocional</h4>
              <div class="modifier-bubbles">
                <div *ngFor="let mod of getTopModifiers(location)" 
                     class="modifier-bubble"
                     [style.background]="getEmotionColor(mod.emotion)">
                  {{mod.emotion}}: x{{mod.value}}
                </div>
              </div>
            </div>
          </div>

          <div class="card-footer">
            <div class="footer-actions">
              <button class="btn-icon" (click)="$event.stopPropagation(); editLocation(location.id!)">
                <i class="fas fa-edit"></i>
              </button>
              <button class="btn-icon delete" (click)="$event.stopPropagation(); deleteLocation(location.id!)">
                <i class="fas fa-trash"></i>
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Empty State -->
      <div *ngIf="!loading && locations.length === 0" class="empty-state">
        <i class="fas fa-map-marked-alt fa-4x"></i>
        <h3>No hay lugares aún</h3>
        <button class="btn-create" (click)="createLocation()">Crear Primer Lugar</button>
      </div>
    </div>
  `,
  styles: [`
    .locations-list-container { padding: 20px; }
    .header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 30px; }
    .header-left { display: flex; align-items: center; gap: 20px; }
    .btn-back { padding: 8px 16px; background: none; border: 1px solid #ddd; border-radius: 6px; cursor: pointer; }
    .btn-create { padding: 12px 24px; background: #2ecc71; color: white; border: none; border-radius: 8px; cursor: pointer; font-weight: bold; }
    .world-heatmap { background: white; padding: 20px; border-radius: 12px; margin-bottom: 20px; box-shadow: 0 2px 10px rgba(0,0,0,0.05); }
    .importance-grid { display: flex; gap: 10px; flex-wrap: wrap; }
    .importance-dot { width: 15px; height: 15px; border-radius: 50%; }
    .filters-bar { display: flex; gap: 20px; margin-bottom: 30px; }
    .search-box { flex: 1; position: relative; }
    .search-box input { width: 100%; padding: 12px 40px; border: 2px solid #e0e0e0; border-radius: 8px; }
    .search-box i { position: absolute; left: 15px; top: 15px; color: #999; }
    .locations-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 20px; }
    .location-card { background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 10px rgba(0,0,0,0.1); cursor: pointer; }
    .card-header { padding: 20px; color: white; min-height: 100px; }
    .card-body { padding: 20px; }
    .modifier-bubbles { display: flex; flex-wrap: wrap; gap: 5px; }
    .modifier-bubble { padding: 4px 8px; border-radius: 12px; color: white; font-size: 0.75rem; }
    .card-footer { padding: 15px; border-top: 1px solid #eee; display: flex; justify-content: flex-end; }
    .btn-icon { width: 35px; height: 35px; border-radius: 50%; border: none; background: #f0f0f0; cursor: pointer; margin-left: 5px; }
    .btn-icon.delete:hover { background: #e74c3c; color: white; }
    .spinner { width: 40px; height: 40px; border: 4px solid #f3f3f3; border-top: 4px solid #2ecc71; border-radius: 50%; animation: spin 1s linear infinite; margin: 40px auto; }
    @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
    .empty-state { text-align: center; padding: 60px; color: #7f8c8d; }
  `]
})
export class LocationsListComponent implements OnInit {
  worldId: string | null = null;
  world: World | null = null;
  locations: Location[] = [];
  filteredLocations: Location[] = [];
  loading = false;
  searchTerm = '';
  importanceFilter = '0';
  discoveredFilter = 'all';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private worldBuilderService: WorldBuilderService
  ) {}

  ngOnInit() {
    this.worldId = this.route.snapshot.queryParamMap.get('worldId');
    if (this.worldId) {
      this.loadWorld();
      this.loadLocations();
    }
  }

  loadWorld() {
    this.worldBuilderService.getWorld(this.worldId!).subscribe(w => this.world = w);
  }

  loadLocations() {
    this.loading = true;
    this.worldBuilderService.getWorldLocations(this.worldId!).subscribe({
      next: (locs) => {
        this.locations = locs;
        this.filterLocations();
        this.loading = false;
      },
      error: () => this.loading = false
    });
  }

  filterLocations() {
    this.filteredLocations = this.locations.filter(l => {
      const matchesSearch = l.name.toLowerCase().includes(this.searchTerm.toLowerCase());
      const matchesImportance = l.importance >= parseInt(this.importanceFilter);
      return matchesSearch && matchesImportance;
    });
  }

  getImportanceColor(imp: number): string {
    const hue = 120 - (imp * 12);
    return `hsl(${hue}, 70%, 50%)`;
  }

  getEmotionColor(e: string): string {
    const colors: any = { joy: '#f1c40f', sadness: '#3498db', fear: '#9b59b6', anger: '#e74c3c' };
    return colors[e] || '#95a5a6';
  }

  getLocationGradient(l: Location): string {
    return `linear-gradient(135deg, #2ecc71, #27ae60)`;
  }

  getTopModifiers(l: Location) {
    return Object.entries(l.emotional_modifiers || {})
      .map(([emotion, value]) => ({ emotion, value }))
      .slice(0, 3);
  }

  createLocation() { this.router.navigate(['/admin/locations/new'], { queryParams: { worldId: this.worldId } }); }
  viewLocation(id: string) { this.router.navigate(['/admin/locations', id], { queryParams: { worldId: this.worldId } }); }
  editLocation(id: string) { this.router.navigate(['/admin/locations', id, 'edit'], { queryParams: { worldId: this.worldId } }); }
  deleteLocation(id: string) {
    if(confirm('¿Eliminar lugar?')) {
      this.worldBuilderService.deleteLocation(id).subscribe(() => this.loadLocations());
    }
  }
  goBack() { this.router.navigate(['/admin/worlds', this.worldId]); }
}
