// frontend/src/app/admin/services/world-builder.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { World } from '../models/world.model';
import { Character } from '../models/character.model';
import { Location } from '../models/location.model';

@Injectable({
  providedIn: 'root'
})
export class WorldBuilderService {
  private apiUrl = 'http://localhost:8000/api';

  constructor(private http: HttpClient) {}

  // ============= MUNDOS =============
  getWorlds(): Observable<World[]> {
    return this.http.get<World[]>(`${this.apiUrl}/worlds/`);
  }

  getWorld(id: string): Observable<World> {
    return this.http.get<World>(`${this.apiUrl}/worlds/${id}/`);
  }

  createWorld(world: Partial<World>): Observable<World> {
    return this.http.post<World>(`${this.apiUrl}/worlds/`, world);
  }

  updateWorld(id: string, world: Partial<World>): Observable<World> {
    return this.http.put<World>(`${this.apiUrl}/worlds/${id}/`, world);
  }

  deleteWorld(id: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/worlds/${id}/`);
  }

  // ============= PERSONAJES =============
  getWorldCharacters(worldId: string): Observable<Character[]> {
    return this.http.get<Character[]>(`${this.apiUrl}/worlds/${worldId}/characters/`);
  }

  getCharacter(id: string): Observable<Character> {
    return this.http.get<Character>(`${this.apiUrl}/characters/${id}/`);
  }

  createCharacter(worldId: string, character: Partial<Character>): Observable<Character> {
    return this.http.post<Character>(`${this.apiUrl}/worlds/${worldId}/add_character/`, character);
  }

  updateCharacter(id: string, character: Partial<Character>): Observable<Character> {
    return this.http.put<Character>(`${this.apiUrl}/characters/${id}/`, character);
  }

  deleteCharacter(id: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/characters/${id}/`);
  }

  // ============= UBICACIONES =============
  getWorldLocations(worldId: string): Observable<Location[]> {
    return this.http.get<Location[]>(`${this.apiUrl}/worlds/${worldId}/locations/`);
  }

  getLocation(id: string): Observable<Location> {
    return this.http.get<Location>(`${this.apiUrl}/locations/${id}/`);
  }

  createLocation(worldId: string, location: Partial<Location>): Observable<Location> {
    return this.http.post<Location>(`${this.apiUrl}/worlds/${worldId}/add_location/`, location);
  }

  updateLocation(id: string, location: Partial<Location>): Observable<Location> {
    return this.http.put<Location>(`${this.apiUrl}/locations/${id}/`, location);
  }

  deleteLocation(id: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/locations/${id}/`);
  }

  // ============= FÍSICA EMOCIONAL =============
  configureEmotionalPhysics(worldId: string, physics: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/worlds/${worldId}/configure_emotional_physics/`, physics);
  }
}
