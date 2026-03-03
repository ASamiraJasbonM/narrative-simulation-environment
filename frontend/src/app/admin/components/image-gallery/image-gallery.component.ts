// frontend/src/app/admin/components/image-gallery/image-gallery.component.ts
import { Component, Input, OnInit } from '@angular/core';
import { ImageGenerationService, GeneratedImage } from '../../services/image-generation.service';

@Component({
  standalone: false,
  selector: 'app-image-gallery',
  template: `
    <div class="image-gallery">
      <div class="gallery-header">
        <h3><i class="fas fa-images"></i> Galería de Imágenes</h3>
        <button class="btn-generate" (click)="generateNewImage()" [disabled]="generating">
          <i class="fas" [class.fa-magic]="!generating" [class.fa-spinner]="generating"></i>
          {{generating ? 'Generando...' : 'Generar Nueva Imagen'}}
        </button>
      </div>

      <!-- Estado de generación -->
      <div *ngIf="generating" class="generating-status">
        <div class="spinner-small"></div>
        <p>Generando imagen con Gemini... Esto puede tomar unos momentos.</p>
      </div>

      <!-- Grid de imágenes -->
      <div class="images-grid" *ngIf="images.length > 0">
        <div *ngFor="let image of images" class="image-card" 
             [class.active]="image.is_active"
             [class.failed]="image.generation_status === 'failed'">
          
          <div class="image-container">
            <img [src]="image.url" [alt]="'Imagen generada'">
            
            <div class="image-overlay">
              <div class="image-actions">
                <button class="btn-icon" *ngIf="!image.is_active" 
                        (click)="setAsActive(image)" 
                        title="Establecer como activa">
                  <i class="fas fa-star"></i>
                </button>
                <button class="btn-icon" (click)="viewPrompt(image)" title="Ver prompt">
                  <i class="fas fa-file-alt"></i>
                </button>
                <button class="btn-icon" (click)="regenerateImage()" title="Regenerar similar">
                  <i class="fas fa-sync-alt"></i>
                </button>
              </div>
            </div>
            
            <div class="image-badge" *ngIf="image.is_active">
              <i class="fas fa-check-circle"></i> Activa
            </div>
            
            <div class="image-badge failed" *ngIf="image.generation_status === 'failed'">
              <i class="fas fa-exclamation-triangle"></i> Fallida
            </div>
          </div>
          
          <div class="image-info">
            <span class="image-date">{{image.created_at | date:'medium'}}</span>
            <span class="image-status" [class.active]="image.is_active">
              {{image.generation_status}}
            </span>
          </div>
        </div>
      </div>

      <!-- Estado vacío -->
      <div *ngIf="!generating && images.length === 0" class="empty-gallery">
        <i class="fas fa-images fa-4x"></i>
        <p>No hay imágenes generadas para este lugar</p>
        <button class="btn-generate" (click)="generateNewImage()">
          <i class="fas fa-magic"></i> Generar Primera Imagen
        </button>
      </div>

      <!-- Modal de prompt -->
      <div class="modal" *ngIf="selectedPrompt">
        <div class="modal-content">
          <div class="modal-header">
            <h3>📝 Prompt utilizado</h3>
            <button class="btn-close" (click)="selectedPrompt = null">×</button>
          </div>
          <div class="modal-body">
            <pre>{{selectedPrompt}}</pre>
          </div>
          <div class="modal-footer">
            <button class="btn-primary" (click)="copyPrompt()">
              <i class="fas fa-copy"></i> Copiar Prompt
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .image-gallery { background: white; border-radius: 12px; padding: 20px; margin-top: 20px; }
    .gallery-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; }
    .gallery-header h3 { margin: 0; color: #2c3e50; }
    .btn-generate { padding: 10px 20px; background: linear-gradient(135deg, #9b59b6 0%, #8e44ad 100%); color: white; border: none; border-radius: 6px; cursor: pointer; display: flex; align-items: center; gap: 8px; font-weight: 600; }
    .btn-generate:disabled { opacity: 0.5; cursor: not-allowed; }
    .generating-status { text-align: center; padding: 40px; background: #f8f9fa; border-radius: 8px; margin-bottom: 20px; }
    .spinner-small { width: 30px; height: 30px; border: 2px solid #f3f3f3; border-top: 2px solid #9b59b6; border-radius: 50%; animation: spin 1s linear infinite; margin: 0 auto 10px; }
    @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
    .images-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 20px; }
    .image-card { border-radius: 8px; overflow: hidden; box-shadow: 0 2px 10px rgba(0,0,0,0.1); transition: transform 0.2s; position: relative; }
    .image-card:hover { transform: translateY(-2px); box-shadow: 0 4px 15px rgba(0,0,0,0.15); }
    .image-card.active { border: 2px solid #f1c40f; }
    .image-card.failed { opacity: 0.6; filter: grayscale(0.5); }
    .image-container { position: relative; aspect-ratio: 1; overflow: hidden; }
    .image-container img { width: 100%; height: 100%; object-fit: cover; }
    .image-overlay { position: absolute; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; opacity: 0; transition: opacity 0.3s; }
    .image-card:hover .image-overlay { opacity: 1; }
    .image-actions { display: flex; gap: 8px; }
    .btn-icon { width: 36px; height: 36px; border-radius: 50%; border: none; background: white; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: transform 0.2s; }
    .btn-icon:hover { transform: scale(1.1); }
    .image-badge { position: absolute; top: 8px; left: 8px; background: #f1c40f; color: #2c3e50; padding: 4px 8px; border-radius: 4px; font-size: 0.8rem; font-weight: 600; }
    .image-badge.failed { background: #e74c3c; color: white; }
    .image-info { padding: 10px; display: flex; justify-content: space-between; align-items: center; background: #f8f9fa; }
    .image-date { font-size: 0.8rem; color: #7f8c8d; }
    .image-status { font-size: 0.8rem; padding: 2px 6px; border-radius: 3px; background: #e0e0e0; }
    .image-status.active { background: #f1c40f; color: #2c3e50; }
    .empty-gallery { text-align: center; padding: 60px; color: #7f8c8d; }
    .empty-gallery i { color: #bdc3c7; margin-bottom: 20px; }
    .modal { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 1000; }
    .modal-content { background: white; border-radius: 12px; width: 90%; max-width: 600px; max-height: 80vh; overflow-y: auto; }
    .modal-header { padding: 20px; border-bottom: 1px solid #ecf0f1; display: flex; justify-content: space-between; align-items: center; }
    .btn-close { background: none; border: none; font-size: 1.5rem; cursor: pointer; }
    .modal-body { padding: 20px; }
    .modal-body pre { white-space: pre-wrap; background: #f8f9fa; padding: 15px; border-radius: 6px; font-family: monospace; }
    .modal-footer { padding: 20px; border-top: 1px solid #ecf0f1; display: flex; justify-content: flex-end; }
    .btn-primary { padding: 10px 20px; background: #3498db; color: white; border: none; border-radius: 6px; cursor: pointer; display: flex; align-items: center; gap: 8px; }
  `]
})
export class ImageGalleryComponent implements OnInit {
  @Input() locationId!: string;
  
  images: GeneratedImage[] = [];
  generating = false;
  selectedPrompt: string | null = null;

  constructor(private imageService: ImageGenerationService) {}

  ngOnInit() {
    if (this.locationId) {
      this.loadImages();
    }
  }

  loadImages() {
    this.imageService.getLocationImages(this.locationId).subscribe({
      next: (images) => {
        this.images = images;
      },
      error: (err) => {
        console.error('Error loading images:', err);
      }
    });
  }

  generateNewImage() {
    this.generating = true;
    this.imageService.generateLocationImage(this.locationId).subscribe({
      next: (response) => {
        if (response.status === 'success') {
          setTimeout(() => {
            this.loadImages();
            this.generating = false;
          }, 2000);
        } else {
          this.generating = false;
        }
      },
      error: (err) => {
        console.error('Error generating image:', err);
        this.generating = false;
      }
    });
  }

  setAsActive(image: GeneratedImage) {
    this.imageService.setActiveImage(this.locationId, image.id).subscribe({
      next: () => {
        this.loadImages();
      },
      error: (err) => {
        console.error('Error setting active image:', err);
      }
    });
  }

  viewPrompt(image: GeneratedImage) {
    this.selectedPrompt = image.prompt;
  }

  copyPrompt() {
    if (this.selectedPrompt) {
      navigator.clipboard.writeText(this.selectedPrompt);
    }
  }

  regenerateImage() {
    this.generateNewImage();
  }
}
