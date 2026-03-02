import { Component, OnInit } from '@angular/core';
import { AdminService } from './services/admin.service';

@Component({
  selector: 'app-admin-layout',
  standalone: false,
  template: `
    <div class="admin-container">
      <!-- Sidebar -->
      <div class="sidebar" [class.collapsed]="sidebarCollapsed">
        <div class="sidebar-header">
          <h2 *ngIf="!sidebarCollapsed">World Builder</h2>
          <button (click)="toggleSidebar()" class="toggle-btn">
            <i class="fas" [class.fa-chevron-left]="!sidebarCollapsed" [class.fa-chevron-right]="sidebarCollapsed"></i>
          </button>
        </div>
        
        <nav class="sidebar-nav">
          <a routerLink="/admin" routerLinkActive="active" [routerLinkActiveOptions]="{exact: true}">
            <i class="fas fa-tachometer-alt"></i>
            <span *ngIf="!sidebarCollapsed">Dashboard</span>
          </a>
          
          <div class="nav-section">
            <div class="section-title" *ngIf="!sidebarCollapsed">🌍 MUNDOS</div>
            <a routerLink="/admin/worlds" routerLinkActive="active">
              <i class="fas fa-globe"></i>
              <span *ngIf="!sidebarCollapsed">Todos los Mundos</span>
            </a>
            <a routerLink="/admin/locations" routerLinkActive="active">
              <i class="fas fa-map-marker-alt"></i>
              <span *ngIf="!sidebarCollapsed">Lugares</span>
            </a>
          </div>
          
          <div class="nav-section">
            <div class="section-title" *ngIf="!sidebarCollapsed">👥 PERSONAJES</div>
            <a routerLink="/admin/characters" routerLinkActive="active">
              <i class="fas fa-users"></i>
              <span *ngIf="!sidebarCollapsed">Todos los Personajes</span>
            </a>
          </div>
          
          <div class="nav-section">
            <div class="section-title" *ngIf="!sidebarCollapsed">🧠 MOTOR NARRATIVO</div>
            <a *ngFor="let world of worlds" 
               [routerLink]="['/admin/timeline', world.id]" 
               routerLinkActive="active">
              <i class="fas fa-history"></i>
              <span *ngIf="!sidebarCollapsed">{{world.name}} - Timeline</span>
            </a>
            <a *ngFor="let world of worlds" 
               [routerLink]="['/admin/agent-test', world.id]" 
               routerLinkActive="active">
              <i class="fas fa-robot"></i>
              <span *ngIf="!sidebarCollapsed">{{world.name}} - Probar Agente</span>
            </a>
            <a *ngFor="let world of worlds" 
               [routerLink]="['/admin/emotional-physics', world.id]" 
               routerLinkActive="active">
              <i class="fas fa-heartbeat"></i>
              <span *ngIf="!sidebarCollapsed">{{world.name}} - Física Emocional</span>
            </a>
          </div>
        </nav>
      </div>
      
      <!-- Main Content -->
      <div class="main-content" [class.expanded]="sidebarCollapsed">
        <div class="top-bar">
          <div class="world-selector" *ngIf="worlds.length > 0">
            <select (change)="switchWorld($event)" [value]="selectedWorldId">
              <option *ngFor="let world of worlds" [value]="world.id">
                🌎 {{world.name}} ({{world.genre}})
              </option>
            </select>
          </div>
          
          <div class="user-menu">
            <span>👤 Admin</span>
          </div>
        </div>
        
        <div class="content-area">
          <router-outlet></router-outlet>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .admin-container {
      display: flex;
      height: 100vh;
      background: #f5f5f5;
    }
    
    .sidebar {
      width: 260px;
      background: linear-gradient(180deg, #2c3e50 0%, #1a2632 100%);
      color: white;
      transition: width 0.3s ease;
      overflow-y: auto;
      box-shadow: 2px 0 10px rgba(0,0,0,0.1);
    }
    
    .sidebar.collapsed {
      width: 70px;
    }
    
    .sidebar-header {
      padding: 20px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-bottom: 1px solid rgba(255,255,255,0.1);
    }
    
    .sidebar-header h2 {
      margin: 0;
      font-size: 1.2rem;
      color: #ecf0f1;
    }
    
    .toggle-btn {
      background: transparent;
      border: none;
      color: white;
      cursor: pointer;
      font-size: 1.2rem;
    }
    
    .sidebar-nav {
      padding: 20px 0;
    }
    
    .nav-section {
      margin-bottom: 20px;
    }
    
    .section-title {
      padding: 10px 20px;
      font-size: 0.8rem;
      text-transform: uppercase;
      color: #95a5a6;
      letter-spacing: 1px;
    }
    
    .sidebar-nav a {
      display: flex;
      align-items: center;
      padding: 12px 20px;
      color: #bdc3c7;
      text-decoration: none;
      transition: all 0.3s;
      gap: 12px;
    }
    
    .sidebar-nav a:hover {
      background: rgba(255,255,255,0.1);
      color: white;
    }
    
    .sidebar-nav a.active {
      background: #3498db;
      color: white;
      border-left: 4px solid #f1c40f;
    }
    
    .sidebar-nav i {
      width: 20px;
      text-align: center;
    }
    
    .main-content {
      flex: 1;
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }
    
    .top-bar {
      height: 60px;
      background: white;
      border-bottom: 1px solid #e0e0e0;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 20px;
      box-shadow: 0 2px 5px rgba(0,0,0,0.05);
    }
    
    .world-selector select {
      padding: 8px 12px;
      border-radius: 4px;
      border: 1px solid #ddd;
      font-size: 0.9rem;
      min-width: 200px;
    }
    
    .content-area {
      flex: 1;
      overflow-y: auto;
      padding: 20px;
      background: #f5f7fa;
    }
  `]
})
export class AdminLayoutComponent implements OnInit {
  sidebarCollapsed = false;
  worlds: any[] = [];
  selectedWorldId: string = '';

  constructor(private adminService: AdminService) {}

  ngOnInit() {
    this.loadWorlds();
  }

  loadWorlds() {
    this.adminService.getWorlds().subscribe(worlds => {
      this.worlds = worlds;
      if (worlds.length > 0 && !this.selectedWorldId) {
        this.selectedWorldId = worlds[0].id;
      }
    });
  }

  toggleSidebar() {
    this.sidebarCollapsed = !this.sidebarCollapsed;
  }

  switchWorld(event: any) {
    this.selectedWorldId = event.target.value;
    // Recargar datos del mundo seleccionado
  }
}
