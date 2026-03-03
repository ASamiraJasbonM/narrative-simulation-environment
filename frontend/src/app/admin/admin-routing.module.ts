// frontend/src/app/admin/admin-routing.module.ts
import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AdminLayoutComponent } from './admin-layout.component';
import { DashboardComponent } from './pages/dashboard/dashboard.component';
import { WorldsListComponent } from './pages/worlds/worlds-list/worlds-list.component';
import { WorldDetailComponent } from './pages/worlds/world-detail/world-detail.component';
import { CharactersListComponent } from './pages/characters/characters-list/characters-list.component';
import { CharacterDetailComponent } from './pages/characters/character-detail/character-detail.component';
import { LocationsListComponent } from './pages/locations/locations-list/locations-list.component';
import { LocationDetailComponent } from './pages/locations/location-detail/location-detail.component';
import { LocationConnectionsComponent } from './pages/locations/location-connections/location-connections.component';
import { TimelineViewerComponent } from './pages/timeline/timeline-viewer/timeline-viewer.component';
import { AgentTestComponent } from './pages/agent-test/agent-test.component';
import { EmotionalPhysicsComponent } from './pages/emotional-physics/emotional-physics.component';

const routes: Routes = [
  {
    path: '',
    component: AdminLayoutComponent,
    children: [
      { path: '', component: DashboardComponent },
      { path: 'worlds', component: WorldsListComponent },
      { path: 'worlds/new', component: WorldDetailComponent },
      { path: 'worlds/:id', component: WorldDetailComponent },
      { path: 'worlds/:id/edit', component: WorldDetailComponent },
      { path: 'characters', component: CharactersListComponent },
      { path: 'characters/new', component: CharacterDetailComponent },
      { path: 'characters/:id', component: CharacterDetailComponent },
      { path: 'characters/:id/edit', component: CharacterDetailComponent },
      
      // Lugares
      { path: 'locations', component: LocationsListComponent },
      { path: 'locations/new', component: LocationDetailComponent },
      { path: 'locations/:id', component: LocationDetailComponent },
      { path: 'locations/:id/edit', component: LocationDetailComponent },
      { path: 'locations/:id/connections', component: LocationConnectionsComponent },
      
      { path: 'timeline/:worldId', component: TimelineViewerComponent },
      { path: 'agent-test/:worldId', component: AgentTestComponent },
      { path: 'emotional-physics/:worldId', component: EmotionalPhysicsComponent }
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AdminRoutingModule { }
