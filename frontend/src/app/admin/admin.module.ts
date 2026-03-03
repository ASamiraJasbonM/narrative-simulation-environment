import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { AdminRoutingModule } from './admin-routing.module';

// Components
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
import { ImageGalleryComponent } from './components/image-gallery/image-gallery.component';

@NgModule({
  declarations: [
    AdminLayoutComponent,
    DashboardComponent,
    WorldsListComponent,
    WorldDetailComponent,
    CharactersListComponent,
    CharacterDetailComponent,
    LocationsListComponent,
    LocationDetailComponent,
    LocationConnectionsComponent,
    TimelineViewerComponent,
    AgentTestComponent,
    EmotionalPhysicsComponent,
    ImageGalleryComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RouterModule,
    AdminRoutingModule
  ]
})
export class AdminModule { }
