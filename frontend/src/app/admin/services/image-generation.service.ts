// frontend/src/app/admin/services/image-generation.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface GeneratedImage {
  id: string;
  url: string;
  prompt: string;
  created_at: string;
  is_active: boolean;
  generation_status: 'pending' | 'generating' | 'completed' | 'failed';
  error_message?: string;
  title?: string;
  description?: string;
}

export interface ImageGenerationResult {
  status: 'success' | 'error';
  image_id?: string;
  image_url?: string;
  prompt?: string;
  generation_status?: string;
  error?: string;
}

@Injectable({
  providedIn: 'root'
})
export class ImageGenerationService {
  private apiUrl = 'http://localhost:8000/api';

  constructor(private http: HttpClient) {}

  // Generar imagen para un lugar
  generateLocationImage(locationId: string): Observable<ImageGenerationResult> {
    return this.http.post<ImageGenerationResult>(`${this.apiUrl}/locations/${locationId}/generate_image/`, {});
  }

  // Obtener todas las imágenes de un lugar
  getLocationImages(locationId: string): Observable<GeneratedImage[]> {
    return this.http.get<GeneratedImage[]>(`${this.apiUrl}/locations/${locationId}/images/`);
  }

  // Establecer imagen activa
  setActiveImage(locationId: string, imageId: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/locations/${locationId}/set_active_image/`, {
      image_id: imageId
    });
  }

  // Generar imágenes para todo el árbol
  generateTreeImages(locationId: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/locations/${locationId}/generate_tree_images/`, {});
  }

  // Subir imagen manualmente (opcional)
  uploadImage(locationId: string, file: File): Observable<any> {
    const formData = new FormData();
    formData.append('image', file);
    return this.http.post(`${this.apiUrl}/locations/${locationId}/upload_image/`, formData);
  }
}
