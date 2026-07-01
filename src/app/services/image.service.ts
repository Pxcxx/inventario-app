import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../environments/environment';
import { CloudinaryResponse } from '../interfaces/cloudinary-response';

@Injectable({
  providedIn: 'root',
})
export class ImageService {
  private readonly uploadUrl = `https://api.cloudinary.com/v1_1/${environment.cloudinary.cloudName}/image/upload`;
  private readonly uploadPreset = environment.cloudinary.uploadPreset;
  constructor(private readonly http: HttpClient) {}

  /**
   * Sube una imagen a Cloudinary usando un unsigned upload preset.
   */
  uploadImage(file: File): Observable<CloudinaryResponse> {

    if (!file) {
        throw new Error('No se seleccionó ninguna imagen.');
    }

    const formData = new FormData();

    formData.append('file', file);

    formData.append('upload_preset', this.uploadPreset);

    return this.http.post<CloudinaryResponse>(
        this.uploadUrl,
        formData
    );
}

  /**
   * Registra la intención de eliminar una imagen de Cloudinary.
   * Por seguridad, la eliminación real no se realiza desde Angular.
   */
  deleteImage(publicId: string): void {
    console.warn(
      `La eliminación de imágenes debe hacerse desde un backend seguro. Public ID: ${publicId}`
    );
  }
}
