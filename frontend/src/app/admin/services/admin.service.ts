import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AdminService {
  private apiUrl = 'http://localhost:8000/api';

  constructor(private http: HttpClient) {}

  // Worlds
  getWorlds(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/worlds/`);
  }

  getWorld(id: string): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/worlds/${id}/`);
  }

  createWorld(data: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/worlds/`, data);
  }

  updateWorld(id: string, data: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/worlds/${id}/`, data);
  }

  // Characters
  getWorldCharacters(worldId: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/worlds/${worldId}/characters/`);
  }

  createCharacter(worldId: string, data: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/worlds/${worldId}/add_character/`, data);
  }

  updateCharacter(id: string, data: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/characters/${id}/`, data);
  }

  // Timeline
  getTimeline(worldId: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/narrative/${worldId}/get_timeline/`);
  }

  // Agent
  generateScene(worldId: string, decision: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/narrative/make_decision/`, {
      timeline_id: worldId,
      decision: decision
    });
  }

  startStory(worldId: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/narrative/${worldId}/start_story/`, {});
  }

  resetSimulation(worldId: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/narrative/${worldId}/reset/`, {});
  }

  // Emotional Physics
  configureEmotionalPhysics(worldId: string, physics: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/worlds/${worldId}/configure_emotional_physics/`, physics);
  }
}
