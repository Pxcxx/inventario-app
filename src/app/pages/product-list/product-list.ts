import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatTableModule } from '@angular/material/table';

import { Product } from '../../models/product';
import { ProductService } from '../../services/product.service';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
  ],
  templateUrl: './product-list.html',
  styleUrl: './product-list.css',
})
export class ProductList implements OnInit {

  products: Product[] = [];
  filteredProducts: Product[] = [];

  isLoading = false;
  searchTerm = '';

  displayedColumns: string[] = [
    'codigoProducto',
    'descripcion',
    'precio',
    'existencias',
    'imagen',
    'acciones'
  ];

  constructor(
    private readonly productService: ProductService,
    private readonly router: Router
  ) {}

  ngOnInit(): void {
    this.loadProducts();
  }

  async loadProducts(): Promise<void> {

    this.isLoading = true;

    try {
      this.products = await this.productService.getProducts();
      this.applyFilter();

    } catch (error) {
      console.error('Error al cargar productos:', error);

    } finally {
      this.isLoading = false;
    }
  }

  applyFilter(): void {

    const term = this.searchTerm.trim().toLowerCase();

    if (!term) {
      this.filteredProducts = [...this.products];
      return;
    }

    this.filteredProducts = this.products.filter((product) =>
      product.codigoProducto.toLowerCase().includes(term) ||
      product.descripcion.toLowerCase().includes(term)
    );
  }

  goToNewProduct(): void {
    this.router.navigate(['/product-form']);
  }

  goToEdit(productId?: string): void {
    if (!productId) return;

    this.router.navigate(['/product-form', productId]);
  }

  async deleteProduct(productId?: string): Promise<void> {

    if (!productId) return;

    const confirmed = window.confirm('¿Deseas eliminar este producto?');

    if (!confirmed) return;

    try {
      await this.productService.deleteProduct(productId);

      // actualizar sin recargar backend
      this.products = this.products.filter(p => p.id !== productId);
      this.applyFilter();

    } catch (error) {
      console.error('Error al eliminar producto:', error);
    }
  }
}