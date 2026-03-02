import { Component, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { AdminService } from '../../services/admin.service';
import { Subscription } from 'rxjs';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-agent-test',
  standalone: false, // Will be part of AdminModule
  template: `
    <div class="agent-test-container">
      <h1>🤖 Prueba del Agente Narrativo</h1>
      <p class="subtitle">Mundo: {{worldName}}</p>
      
      <div class="test-grid">
        <!-- Panel de Control Izquierdo -->
        <div class="control-panel">
          <div class="card">
            <h3>🎮 Controles de Simulación</h3>
            
            <div class="world-info">
              <h4>Mundo Actual: {{worldName}}</h4>
              <div class="metric-bars">
                <div class="metric">
                  <label>Oscuridad Emocional:</label>
                  <div class="progress-bar">
                    <div class="progress" [style.width.%]="worldStats?.emotional_darkness || 0"></div>
                  </div>
                  <span class="value">{{worldStats?.emotional_darkness || 0}}%</span>
                </div>
                <div class="metric">
                  <label>Nivel de Magia:</label>
                  <div class="progress-bar">
                    <div class="progress magic" [style.width.%]="worldStats?.magic_level || 0"></div>
                  </div>
                  <span class="value">{{worldStats?.magic_level || 0}}%</span>
                </div>
              </div>
            </div>
            
            <div class="input-group">
              <label>Decisión del Usuario:</label>
              <textarea 
                [(ngModel)]="userDecision" 
                placeholder="Escribe lo que el usuario quiere hacer..."
                rows="3"
              ></textarea>
            </div>
            
            <div class="button-group">
              <button (click)="generateScene()" [disabled]="loading" class="btn-primary">
                <span *ngIf="!loading">🎬 Generar Escena</span>
                <span *ngIf="loading">Generando...</span>
              </button>
              
              <button (click)="resetSimulation()" class="btn-secondary">
                🔄 Reiniciar Simulación
              </button>
            </div>
            
            <!-- Visualización de Física Emocional -->
            <div class="emotional-physics-preview">
              <h4>⚡ Física Emocional Activa</h4>
              <div class="multipliers">
                <div class="multiplier-item" *ngFor="let emotion of emotionalMultipliers | keyvalue">
                  <span class="emotion-name">{{emotion.key}}:</span>
                  <span class="emotion-value" [class.positive]="(emotion.value || 0) > 1" [class.negative]="(emotion.value || 0) < 1">
                    x{{(emotion.value || 0) | number:'1.1-1'}}
                  </span>
                </div>
              </div>
            </div>
          </div>
          
          <!-- Estados de Personajes -->
          <div class="card">
            <h3>📊 Estados Emocionales Actuales</h3>
            <div class="character-states">
              <div *ngFor="let character of characters" class="character-card">
                <h4>{{character.name}}</h4>
                <div class="emotional-bars">
                  <div *ngFor="let emotion of character.emotionalState | keyvalue" class="emotion-bar">
                    <span class="emotion-label">{{emotion.key}}</span>
                    <div class="bar-container">
                      <div class="bar" [style.width.%]="emotion.value" 
                           [style.background]="getEmotionColor($any(emotion.key))"></div>
                    </div>
                    <span class="emotion-value">{{(emotion.value || 0) | number:'1.0-0'}}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <!-- Panel de Visualización Derecho -->
        <div class="visualization-panel">
          <!-- Escena Generada -->
          <div class="card scene-card" *ngIf="currentScene">
            <div class="scene-header">
              <h2>{{currentScene.title}}</h2>
              <span class="scene-type">{{currentScene.event_type}}</span>
            </div>
            
            <div class="scene-content">
              <div class="scene-text">
                <p>{{currentScene.description}}</p>
              </div>
              
              <!-- Diálogos -->
              <div class="dialogue-section" *ngIf="currentScene.dialogue?.length > 0">
                <h4>💬 Diálogo</h4>
                <div *ngFor="let line of currentScene.dialogue" class="dialogue-line">
                  <span class="character-name">{{line.character}}:</span>
                  <span class="line-text">"{{line.line}}"</span>
                </div>
              </div>
              
              <!-- Prompt Visual -->
              <div class="visual-prompt" *ngIf="currentScene.visual_prompt">
                <h4>🎨 Prompt para Imagen</h4>
                <div class="prompt-box">
                  {{currentScene.visual_prompt}}
                </div>
              </div>
              
              <!-- Impacto Emocional -->
              <div class="emotional-impact" *ngIf="currentScene.emotional_impact">
                <h4>💔 Impacto Emocional</h4>
                <div *ngFor="let impact of currentScene.emotional_impact | keyvalue" class="impact-item">
                  <strong>{{impact.key}}:</strong>
                  <div class="impact-changes">
                    <span *ngFor="let change of impact.value | keyvalue" 
                          class="change" 
                          [class.positive]="(change.value || 0) > 0"
                          [class.negative]="(change.value || 0) < 0">
                      {{change.key}}: {{(change.value || 0) > 0 ? '+' : ''}}{{change.value}}
                    </span>
                  </div>
                </div>
              </div>
              
              <!-- Opciones para el Usuario -->
              <div class="user-choices" *ngIf="currentScene.user_choices">
                <h4>🔮 Opciones para el Usuario</h4>
                <div *ngFor="let choice of currentScene.user_choices" class="choice-card">
                  <p class="choice-text">{{choice.text}}</p>
                  <p class="choice-implication">{{choice.implications}}</p>
                </div>
              </div>
            </div>
          </div>
          
          <!-- Timeline de Eventos -->
          <div class="card timeline-preview">
            <h3>📜 Timeline Reciente</h3>
            <div class="timeline-events">
              <div *ngFor="let event of recentEvents" class="timeline-event">
                <div class="event-marker" [style.background]="getEventColor(event.type)"></div>
                <div class="event-content">
                  <div class="event-title">{{event.title}}</div>
                  <div class="event-time">{{event.timestamp | date:'short'}}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <!-- Panel de Debug (Director Mode) -->
      <div class="debug-panel" *ngIf="showDebug">
        <div class="debug-header" (click)="toggleDebug()">
          <h3>🔧 Director Mode (Debug)</h3>
          <i class="fas" [class.fa-chevron-up]="showDebug" [class.fa-chevron-down]="!showDebug"></i>
        </div>
        
        <div class="debug-content" *ngIf="showDebug">
          <div class="debug-section">
            <h4>Prompt Enviado a Gemini:</h4>
            <pre>{{lastPrompt}}</pre>
          </div>
          
          <div class="debug-section">
            <h4>Respuesta Raw de Gemini:</h4>
            <pre>{{lastRawResponse}}</pre>
          </div>
          
          <div class="debug-section">
            <h4>Estructura del Director:</h4>
            <pre>{{lastStructuralBrief | json}}</pre>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .agent-test-container {
      padding: 20px;
    }
    
    h1 {
      margin: 0 0 10px 0;
      color: #2c3e50;
    }
    
    .subtitle {
      color: #7f8c8d;
      margin-bottom: 30px;
    }
    
    .test-grid {
      display: grid;
      grid-template-columns: 1fr 1.5fr;
      gap: 20px;
    }
    
    .card {
      background: white;
      border-radius: 8px;
      padding: 20px;
      margin-bottom: 20px;
      box-shadow: 0 2px 10px rgba(0,0,0,0.05);
    }
    
    .card h3 {
      margin-top: 0;
      margin-bottom: 20px;
      color: #34495e;
      border-bottom: 2px solid #ecf0f1;
      padding-bottom: 10px;
    }
    
    .metric-bars {
      margin: 15px 0;
    }
    
    .metric {
      margin-bottom: 10px;
      display: flex;
      align-items: center;
      gap: 10px;
    }
    
    .metric label {
      width: 120px;
      font-size: 0.9rem;
    }
    
    .progress-bar {
      flex: 1;
      height: 8px;
      background: #ecf0f1;
      border-radius: 4px;
      overflow: hidden;
    }
    
    .progress {
      height: 100%;
      background: #e74c3c;
      transition: width 0.3s;
    }
    
    .progress.magic {
      background: #9b59b6;
    }
    
    .value {
      width: 40px;
      font-size: 0.9rem;
      color: #7f8c8d;
    }
    
    .input-group {
      margin: 20px 0;
    }
    
    .input-group label {
      display: block;
      margin-bottom: 8px;
      font-weight: 500;
    }
    
    textarea {
      width: 100%;
      padding: 12px;
      border: 2px solid #e0e0e0;
      border-radius: 6px;
      font-family: inherit;
      resize: vertical;
      transition: border-color 0.3s;
    }
    
    textarea:focus {
      border-color: #3498db;
      outline: none;
    }
    
    .button-group {
      display: flex;
      gap: 10px;
      margin-bottom: 20px;
    }
    
    .btn-primary {
      flex: 2;
      padding: 12px;
      background: #3498db;
      color: white;
      border: none;
      border-radius: 6px;
      cursor: pointer;
      font-weight: 500;
      transition: background 0.3s;
    }
    
    .btn-primary:hover:not(:disabled) {
      background: #2980b9;
    }
    
    .btn-primary:disabled {
      background: #bdc3c7;
      cursor: not-allowed;
    }
    
    .btn-secondary {
      flex: 1;
      padding: 12px;
      background: #95a5a6;
      color: white;
      border: none;
      border-radius: 6px;
      cursor: pointer;
      transition: background 0.3s;
    }
    
    .btn-secondary:hover {
      background: #7f8c8d;
    }
    
    .emotional-physics-preview {
      border-top: 1px solid #ecf0f1;
      padding-top: 15px;
    }
    
    .multipliers {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 10px;
    }
    
    .multiplier-item {
      display: flex;
      justify-content: space-between;
      padding: 5px;
      background: #f8f9fa;
      border-radius: 4px;
    }
    
    .emotion-value.positive {
      color: #27ae60;
    }
    
    .emotion-value.negative {
      color: #c0392b;
    }
    
    .character-card {
      border: 1px solid #ecf0f1;
      border-radius: 6px;
      padding: 15px;
      margin-bottom: 15px;
    }
    
    .character-card h4 {
      margin: 0 0 10px 0;
      color: #2c3e50;
    }
    
    .emotional-bars {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    
    .emotion-bar {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 0.85rem;
    }
    
    .emotion-label {
      width: 80px;
      text-transform: capitalize;
    }
    
    .bar-container {
      flex: 1;
      height: 6px;
      background: #ecf0f1;
      border-radius: 3px;
      overflow: hidden;
    }
    
    .bar {
      height: 100%;
      transition: width 0.3s;
    }
    
    .scene-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 15px;
    }
    
    .scene-header h2 {
      margin: 0;
      font-size: 1.5rem;
      color: #2c3e50;
    }
    
    .scene-type {
      padding: 4px 8px;
      background: #3498db;
      color: white;
      border-radius: 4px;
      font-size: 0.8rem;
    }
    
    .scene-text {
      line-height: 1.6;
      color: #34495e;
    }
    
    .dialogue-section {
      margin: 20px 0;
      padding: 15px;
      background: #f8f9fa;
      border-radius: 6px;
    }
    
    .dialogue-line {
      margin: 10px 0;
    }
    
    .character-name {
      font-weight: bold;
      color: #2980b9;
    }
    
    .line-text {
      font-style: italic;
    }
    
    .visual-prompt {
      margin: 20px 0;
    }
    
    .prompt-box {
      padding: 15px;
      background: #2c3e50;
      color: #ecf0f1;
      border-radius: 6px;
      font-family: monospace;
      white-space: pre-wrap;
    }
    
    .emotional-impact {
      margin: 20px 0;
    }
    
    .impact-item {
      margin: 10px 0;
      padding: 10px;
      background: #f8f9fa;
      border-radius: 4px;
    }
    
    .impact-changes {
      display: flex;
      gap: 10px;
      flex-wrap: wrap;
      margin-top: 5px;
    }
    
    .change {
      padding: 2px 6px;
      border-radius: 3px;
      font-size: 0.85rem;
    }
    
    .change.positive {
      background: #d4edda;
      color: #155724;
    }
    
    .change.negative {
      background: #f8d7da;
      color: #721c24;
    }
    
    .choice-card {
      padding: 15px;
      background: #f8f9fa;
      border-radius: 6px;
      margin: 10px 0;
      border-left: 4px solid #f1c40f;
    }
    
    .choice-text {
      font-weight: bold;
      margin: 0 0 5px 0;
    }
    
    .choice-implication {
      color: #7f8c8d;
      font-size: 0.9rem;
      margin: 0;
    }
    
    .timeline-events {
      max-height: 300px;
      overflow-y: auto;
    }
    
    .timeline-event {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 10px;
      border-bottom: 1px solid #ecf0f1;
    }
    
    .event-marker {
      width: 10px;
      height: 10px;
      border-radius: 50%;
    }
    
    .event-content {
      flex: 1;
    }
    
    .event-title {
      font-weight: 500;
    }
    
    .event-time {
      font-size: 0.8rem;
      color: #7f8c8d;
    }
    
    .debug-panel {
      margin-top: 30px;
      border: 1px solid #e0e0e0;
      border-radius: 6px;
      overflow: hidden;
    }
    
    .debug-header {
      background: #34495e;
      color: white;
      padding: 12px 20px;
      cursor: pointer;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    
    .debug-header h3 {
      margin: 0;
    }
    
    .debug-content {
      padding: 20px;
      background: #1e2b3a;
      color: #ecf0f1;
      max-height: 500px;
      overflow-y: auto;
    }
    
    .debug-section {
      margin-bottom: 20px;
    }
    
    .debug-section h4 {
      color: #3498db;
      margin: 0 0 10px 0;
    }
    
    .debug-section pre {
      background: #0f1a24;
      padding: 15px;
      border-radius: 4px;
      overflow-x: auto;
      font-size: 0.85rem;
    }
  `]
})
export class AgentTestComponent implements OnInit, OnDestroy {
  worldId: string = '';
  worldName: string = '';
  worldStats: any = {};
  emotionalMultipliers: any = {};
  characters: any[] = [];
  currentScene: any = null;
  recentEvents: any[] = [];
  userDecision: string = '';
  loading: boolean = false;
  showDebug: boolean = true;
  
  // Debug info
  lastPrompt: string = '';
  lastRawResponse: string = '';
  lastStructuralBrief: any = null;
  
  private subscriptions: Subscription[] = [];

  constructor(
    private route: ActivatedRoute,
    private adminService: AdminService
  ) {}

  ngOnInit() {
    this.subscriptions.push(
      this.route.params.subscribe(params => {
        this.worldId = params['worldId'];
        this.loadWorldData();
        this.loadCharacters();
        this.loadTimeline();
      })
    );
  }

  ngOnDestroy() {
    this.subscriptions.forEach(sub => sub.unsubscribe());
  }

  loadWorldData() {
    this.adminService.getWorld(this.worldId).subscribe(world => {
      this.worldName = world.name;
      this.worldStats = {
        emotional_darkness: world.emotional_physics?.base_atmosphere === 'oppressive' ? 80 : 30,
        magic_level: world.magic_level || 50
      };
      this.emotionalMultipliers = world.emotional_physics?.emotional_multipliers || {};
    });
  }

  loadCharacters() {
    this.adminService.getWorldCharacters(this.worldId).subscribe(characters => {
      this.characters = characters.map(char => ({
        ...char,
        emotionalState: char.current_emotional_state || {}
      }));
    });
  }

  loadTimeline() {
    this.adminService.getTimeline(this.worldId).subscribe(timeline => {
      this.recentEvents = timeline.events?.slice(-5) || [];
    });
  }

  generateScene() {
    this.loading = true;
    
    // Guardar prompt para debug
    this.lastPrompt = this.buildDebugPrompt();
    
    this.adminService.generateScene(this.worldId, this.userDecision).subscribe({
      next: (response) => {
        this.currentScene = response.scene;
        this.lastRawResponse = JSON.stringify(response, null, 2);
        this.lastStructuralBrief = response.debug_info?.structural_brief;
        
        // Actualizar estados emocionales
        if (response.emotional_updates) {
          this.updateCharacterStates(response.emotional_updates);
        }
        
        // Recargar timeline para mostrar nuevo evento
        this.loadTimeline();
        
        this.loading = false;
        this.userDecision = ''; // Limpiar decisión
      },
      error: (error) => {
        console.error('Error generating scene:', error);
        this.loading = false;
      }
    });
  }

  resetSimulation() {
    if (confirm('¿Estás seguro de reiniciar la simulación? Se perderá todo el progreso.')) {
      this.adminService.resetSimulation(this.worldId).subscribe(() => {
        this.currentScene = null;
        this.recentEvents = [];
        this.loadCharacters(); // Recargar estados iniciales
      });
    }
  }

  toggleDebug() {
    this.showDebug = !this.showDebug;
  }

  getEmotionColor(emotion: string): string {
    const colors: any = {
      joy: '#f1c40f',
      sadness: '#3498db',
      fear: '#9b59b6',
      anger: '#e74c3c',
      surprise: '#e67e22',
      trust: '#2ecc71'
    };
    return colors[emotion] || '#95a5a6';
  }

  getEventColor(type: string): string {
    const colors: any = {
      scene: '#3498db',
      dialogue: '#2ecc71',
      action: '#e74c3c',
      thought: '#f39c12'
    };
    return colors[type] || '#95a5a6';
  }

  private buildDebugPrompt(): string {
    return `Contexto del mundo: ${this.worldName}
Decisión del usuario: ${this.userDecision}
Estados emocionales: ${JSON.stringify(this.characters.map(c => ({
      name: c.name,
      state: c.emotionalState
    })), null, 2)}`;
  }

  private updateCharacterStates(updates: any) {
    this.characters.forEach(char => {
      if (updates[char.name]) {
        char.emotionalState = updates[char.name];
      }
    });
  }
}
