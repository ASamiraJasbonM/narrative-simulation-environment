// frontend/src/app/admin/pages/worlds/worlds-list/worlds-list.component.ts
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { WorldBuilderService } from '../../../services/world-builder.service';
import { World } from '../../../models/world.model';

@Component({
  standalone: false,
  selector: 'app-worlds-list',
  template: `
    <div class="worlds-list-container">
      <div class="header">
        <h1>🌍 Mis Mundos</h1>
        <button class="btn-create" (click)="createNewWorld()">
          <i class="fas fa-plus"></i> Crear Nuevo Mundo
        </button>
      </div>

      <div class="worlds-grid">
        <div *ngFor="let world of worlds" class="world-card" 
             [class.active]="world.is_active"
             (click)="viewWorld(world.id!)">
          
          <div class="world-header" [style.background]="getWorldGradient(world)">
            <div class="world-genre">{{world.genre}}</div>
            <div class="world-actions" (click)="$event.stopPropagation()">
              <button class="btn-icon" (click)="editWorld(world.id!)" title="Editar">
                <i class="fas fa-edit"></i>
              </button>
              <button class="btn-icon" (click)="duplicateWorld(world)" title="Duplicar">
                <i class="fas fa-copy"></i>
              </button>
              <button class="btn-icon delete" (click)="deleteWorld(world.id!)" title="Eliminar">
                <i class="fas fa-trash"></i>
              </button>
            </div>
          </div>

          <div class="world-body">
            <h2>{{world.name}}</h2>
            <p class="description">{{world.description | slice:0:100}}...</p>

            <div class="world-stats">
              <div class="stat" title="Oscuridad Emocional">
                <i class="fas fa-moon"></i>
                <div class="stat-bar">
                  <div class="stat-fill" [style.width.%]="getEmotionalDarkness(world)"></div>
                </div>
              </div>
              <div class="stat" title="Nivel de Magia">
                <i class="fas fa-magic"></i>
                <div class="stat-bar">
                  <div class="stat-fill magic" [style.width.%]="world.magic_level || 50"></div>
                </div>
              </div>
            </div>

            <div class="world-meta">
              <span class="badge" *ngFor="let rule of getNarrativeRules(world)">
                {{rule}}
              </span>
            </div>
          </div>

          <div class="world-footer">
            <div class="footer-stats">
              <span><i class="fas fa-users"></i> {{getCharacterCount(world.id!) || 0}}</span>
              <span><i class="fas fa-map-marker-alt"></i> {{getLocationCount(world.id!) || 0}}</span>
              <span><i class="fas fa-clock"></i> {{world.created_at | date:'shortDate'}}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Modal de confirmación para eliminar -->
      <div class="modal" *ngIf="showDeleteModal">
        <div class="modal-content">
          <h3>¿Eliminar mundo?</h3>
          <p>Esta acción no se puede deshacer. Todos los personajes y ubicaciones asociados también serán eliminados.</p>
          <div class="modal-actions">
            <button class="btn-cancel" (click)="showDeleteModal = false">Cancelar</button>
            <button class="btn-confirm-delete" (click)="confirmDelete()">Eliminar</button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .worlds-list-container {
      padding: 20px;
    }

    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 30px;
    }

    .header h1 {
      margin: 0;
      color: #2c3e50;
    }

    .btn-create {
      padding: 12px 24px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      border: none;
      border-radius: 8px;
      font-size: 1rem;
      font-weight: 500;
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 8px;
      transition: transform 0.2s;
    }

    .btn-create:hover {
      transform: translateY(-2px);
    }

    .worlds-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
      gap: 20px;
    }

    .world-card {
      background: white;
      border-radius: 12px;
      overflow: hidden;
      box-shadow: 0 4px 6px rgba(0,0,0,0.1);
      cursor: pointer;
      transition: transform 0.2s, box-shadow 0.2s;
    }

    .world-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 8px 12px rgba(0,0,0,0.15);
    }

    .world-card.active {
      border: 2px solid #4CAF50;
    }

    .world-header {
      height: 100px;
      position: relative;
      padding: 15px;
    }

    .world-genre {
      position: absolute;
      top: 10px;
      left: 10px;
      background: rgba(0,0,0,0.6);
      color: white;
      padding: 4px 8px;
      border-radius: 4px;
      font-size: 0.8rem;
    }

    .world-actions {
      position: absolute;
      top: 10px;
      right: 10px;
      display: flex;
      gap: 5px;
    }

    .btn-icon {
      width: 30px;
      height: 30px;
      border-radius: 50%;
      border: none;
      background: rgba(255,255,255,0.9);
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: background 0.2s;
    }

    .btn-icon:hover {
      background: white;
    }

    .btn-icon.delete:hover {
      background: #ff4444;
      color: white;
    }

    .world-body {
      padding: 20px;
    }

    .world-body h2 {
      margin: 0 0 10px 0;
      color: #2c3e50;
    }

    .description {
      color: #7f8c8d;
      line-height: 1.5;
      margin-bottom: 15px;
    }

    .world-stats {
      margin-bottom: 15px;
    }

    .stat {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 8px;
    }

    .stat i {
      width: 20px;
      color: #666;
    }

    .stat-bar {
      flex: 1;
      height: 6px;
      background: #ecf0f1;
      border-radius: 3px;
      overflow: hidden;
    }

    .stat-fill {
      height: 100%;
      background: linear-gradient(90deg, #ff6b6b, #c44b4b);
      transition: width 0.3s;
    }

    .stat-fill.magic {
      background: linear-gradient(90deg, #a8e6cf, #56ab2f);
    }

    .world-meta {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }

    .badge {
      background: #e0e0e0;
      padding: 4px 8px;
      border-radius: 4px;
      font-size: 0.8rem;
      color: #666;
    }

    .world-footer {
      border-top: 1px solid #ecf0f1;
      padding: 15px 20px;
    }

    .footer-stats {
      display: flex;
      justify-content: space-around;
      color: #7f8c8d;
    }

    .footer-stats span {
      display: flex;
      align-items: center;
      gap: 5px;
    }

    .modal {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0,0,0,0.5);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
    }

    .modal-content {
      background: white;
      padding: 30px;
      border-radius: 12px;
      max-width: 400px;
      width: 90%;
    }

    .modal-actions {
      display: flex;
      gap: 10px;
      margin-top: 20px;
    }

    .btn-cancel {
      flex: 1;
      padding: 10px;
      border: 1px solid #ddd;
      background: white;
      border-radius: 6px;
      cursor: pointer;
    }

    .btn-confirm-delete {
      flex: 1;
      padding: 10px;
      background: #ff4444;
      color: white;
      border: none;
      border-radius: 6px;
      cursor: pointer;
    }
  `]
})
export class WorldsListComponent implements OnInit {
  worlds: World[] = [];
  showDeleteModal = false;
  worldToDelete: string | null = null;
  
  // Cache para estadísticas
  characterCounts: { [worldId: string]: number } = {};
  locationCounts: { [worldId: string]: number } = {};

  constructor(
    private worldBuilderService: WorldBuilderService,
    private router: Router
  ) {}

  ngOnInit() {
    this.loadWorlds();
  }

  loadWorlds() {
    this.worldBuilderService.getWorlds().subscribe(worlds => {
      this.worlds = worlds;
      worlds.forEach(world => {
        if (world.id) {
          this.loadCharacterCount(world.id);
          this.loadLocationCount(world.id);
        }
      });
    });
  }

  loadCharacterCount(worldId: string) {
    this.worldBuilderService.getWorldCharacters(worldId).subscribe(
      characters => this.characterCounts[worldId] = characters.length
    );
  }

  loadLocationCount(worldId: string) {
    this.worldBuilderService.getWorldLocations(worldId).subscribe(
      locations => this.locationCounts[worldId] = locations.length
    );
  }

  createNewWorld() {
    this.router.navigate(['/admin/worlds/new']);
  }

  viewWorld(id: string) {
    this.router.navigate(['/admin/worlds', id]);
  }

  editWorld(id: string) {
    this.router.navigate(['/admin/worlds', id, 'edit']);
  }

  duplicateWorld(world: World) {
    const { id, created_at, updated_at, ...worldData } = world;
    const duplicate = {
      ...worldData,
      name: `${world.name} (Copia)`
    } as any;
    
    this.worldBuilderService.createWorld(duplicate).subscribe(() => {
      this.loadWorlds();
    });
  }

  deleteWorld(id: string) {
    this.worldToDelete = id;
    this.showDeleteModal = true;
  }

  confirmDelete() {
    if (this.worldToDelete) {
      this.worldBuilderService.deleteWorld(this.worldToDelete).subscribe(() => {
        this.showDeleteModal = false;
        this.worldToDelete = null;
        this.loadWorlds();
      });
    }
  }

  getWorldGradient(world: World): string {
    const darkness = this.getEmotionalDarkness(world);
    if (darkness > 70) {
      return 'linear-gradient(135deg, #2c3e50, #1a1a2e)';
    } else if (darkness > 40) {
      return 'linear-gradient(135deg, #667eea, #764ba2)';
    } else {
      return 'linear-gradient(135deg, #a8e6cf, #56ab2f)';
    }
  }

  getEmotionalDarkness(world: World): number {
    const multipliers = world.emotional_physics?.emotional_multipliers;
    if (!multipliers) return 50;
    
    // Calcular oscuridad basada en multiplicadores de emociones negativas
    const negativeEmotions = ['fear', 'sadness', 'anger'];
    const avgNegative = negativeEmotions.reduce((sum, e) => 
      sum + (multipliers[e as keyof typeof multipliers] || 1), 0) / negativeEmotions.length;
    
    return Math.min(100, Math.max(0, (avgNegative - 0.5) * 100 + 50));
  }

  getNarrativeRules(world: World): string[] {
    return world.narrative_rules?.allowed_plot_twists?.slice(0, 3) || [];
  }

  getCharacterCount(worldId: string): number {
    return this.characterCounts[worldId] || 0;
  }

  getLocationCount(worldId: string): number {
    return this.locationCounts[worldId] || 0;
  }
}
