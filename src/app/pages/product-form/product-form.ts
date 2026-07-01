import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { ActivatedRoute, Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { Timestamp } from 'firebase/firestore';
import { Product } from '../../models/product';
import { ImageService } from '../../services/image.service';
import { ProductService } from '../../services/product.service';

@Component({
  selector: 'app-product-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
  ],
  templateUrl: './product-form.html',
  styleUrl: './product-form.css',
})
export class ProductForm implements OnInit, OnDestroy {

  productForm: FormGroup;

  isEditMode = false;
  isLoading = false;
  isSubmitting = false;
  isUploading = false;

  selectedFile: File | null = null;
  previewUrl: string | null = null;

  private productId: string | null = null;
  private cloudinaryPublicId = '';

  constructor(
    public readonly fb: FormBuilder,
    public readonly productService: ProductService,
    public readonly imageService: ImageService,
    public readonly route: ActivatedRoute,
    public readonly router: Router,
    public readonly snackBar: MatSnackBar
  ) {
    this.productForm = this.fb.group({
      codigoProducto: ['', [Validators.required]],
      descripcion: ['', [Validators.required]],
      precio: [null, [Validators.required, Validators.min(0.01)]],
      existencias: [0, [Validators.required, Validators.min(0)]],
    });
  }

  ngOnInit(): void {
    this.route.paramMap.subscribe(async (params) => {
      const id = params.get('id');

      if (id) {
        this.isEditMode = true;
        this.productId = id;
        await this.loadProduct(id);
      }
    });
  }

  ngOnDestroy(): void {
    if (this.previewUrl?.startsWith('blob:')) {
      URL.revokeObjectURL(this.previewUrl);
    }
  }

  async onSubmit(): Promise<void> {

    if (this.isUploading || this.isSubmitting) return;

    if (this.productForm.invalid) {
      this.productForm.markAllAsTouched();
      return;
    }

    if (!this.previewUrl) {
      this.snackBar.open('Debes subir una imagen', 'Cerrar', { duration: 3000 });
      return;
    }

    this.isSubmitting = true;

    try {
      const payload = this.buildProductPayload();

      if (this.isEditMode && this.productId) {
        await this.productService.updateProduct(this.productId, payload);

        this.snackBar.open('Producto actualizado correctamente.', 'Cerrar', {
          duration: 3000,
        });
      } else {
        await this.productService.createProduct(payload);

        this.snackBar.open('Producto creado correctamente.', 'Cerrar', {
          duration: 3000,
        });
      }

      this.router.navigate(['/']);

    } catch (error) {
      console.error('Error al guardar el producto:', error);

      this.snackBar.open('No se pudo guardar el producto.', 'Cerrar', {
        duration: 3000,
      });

    } finally {
      this.isSubmitting = false;
    }
  }

  async onFileSelected(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];

    if (!file) return;

    this.selectedFile = file;
    this.isUploading = true;

    try {
      const response = await firstValueFrom(
        this.imageService.uploadImage(file)
      );

      this.previewUrl = response.secure_url;
      this.cloudinaryPublicId = response.public_id;

      this.snackBar.open('Imagen subida correctamente.', 'Cerrar', {
        duration: 2000,
      });

      // limpiar input para permitir re-subir misma imagen
      input.value = '';

    } catch (error) {
      console.error('Error al subir la imagen:', error);

      this.snackBar.open('Error al subir la imagen.', 'Cerrar', {
        duration: 3000,
      });

    } finally {
      this.isUploading = false;
    }
  }
  public goHome(): void {
  this.router.navigate(['/']);
}

  private async loadProduct(id: string): Promise<void> {

    this.isLoading = true;

    try {
      const product = await this.productService.getProductById(id);

      if (!product) {
        this.snackBar.open('Producto no encontrado.', 'Cerrar', {
          duration: 3000,
        });
        return;
      }

      this.patchForm(product);

    } catch (error) {
      console.error('Error al cargar producto:', error);

      this.snackBar.open('Error al cargar producto.', 'Cerrar', {
        duration: 3000,
      });

    } finally {
      this.isLoading = false;
    }
  }

  private patchForm(product: Product): void {
    this.productForm.patchValue({
      codigoProducto: product.codigoProducto,
      descripcion: product.descripcion,
      precio: product.precio,
      existencias: product.existencias,
    });

    this.previewUrl = product.fotoURL || null;
    this.cloudinaryPublicId = product.cloudinaryPublicId || '';
  }

  private buildProductPayload(): Omit<Product, 'id'> {

    const formValue = this.productForm.getRawValue();

    return {
      codigoProducto: formValue.codigoProducto.trim(),
      descripcion: formValue.descripcion.trim(),
      precio: Number(formValue.precio),
      existencias: Number(formValue.existencias),

      fotoURL: this.previewUrl || '',
      cloudinaryPublicId: this.cloudinaryPublicId,

      fechaCreacion: this.isEditMode ? undefined : Timestamp.now(),
fechaActualizacion: Timestamp.now(),
    };
  }
}