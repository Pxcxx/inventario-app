import { Injectable } from '@angular/core';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore';

import { db } from '../core/firebase';
import { Product } from '../models/product';

@Injectable({
  providedIn: 'root',
})
export class ProductService {

  private readonly collectionName = 'productos';

  /**
   * Obtiene todos los productos.
   */
  async getProducts(): Promise<Product[]> {
    try {
      const productsRef = collection(db, this.collectionName);
      const snapshot = await getDocs(productsRef);

      return snapshot.docs.map((document) => ({
        id: document.id,
        ...(document.data() as Omit<Product, 'id'>),
      }));
    } catch (error) {
      console.error('Error al obtener productos:', error);
      throw error;
    }
  }

  /**
   * Obtiene un producto por ID.
   */
  async getProductById(id: string): Promise<Product | null> {
    try {
      const productRef = doc(db, this.collectionName, id);
      const snapshot = await getDoc(productRef);

      if (!snapshot.exists()) {
        return null;
      }

      return {
        id: snapshot.id,
        ...(snapshot.data() as Omit<Product, 'id'>),
      };
    } catch (error) {
      console.error('Error al obtener el producto:', error);
      throw error;
    }
  }

  /**
   * Crea un nuevo producto.
   */
  async createProduct(product: Omit<Product, 'id'>): Promise<string> {
    try {
      const productsRef = collection(db, this.collectionName);

      const payload = {
        ...product,
        fechaCreacion: serverTimestamp(),
        fechaActualizacion: serverTimestamp(),
      };

      const documentRef = await addDoc(productsRef, payload);

      return documentRef.id;
    } catch (error) {
      console.error('Error al crear el producto:', error);
      throw error;
    }
  }

  /**
   * Actualiza un producto existente.
   */
  async updateProduct(
    id: string,
    product: Partial<Product>
  ): Promise<void> {
    try {
      const productRef = doc(db, this.collectionName, id);

      const payload = {
        ...product,
        fechaActualizacion: serverTimestamp(),
      };

      await updateDoc(productRef, payload);
    } catch (error) {
      console.error('Error al actualizar el producto:', error);
      throw error;
    }
  }

  /**
   * Elimina un producto.
   */
  async deleteProduct(id: string): Promise<void> {
    try {
      const productRef = doc(db, this.collectionName, id);

      await deleteDoc(productRef);
    } catch (error) {
      console.error('Error al eliminar el producto:', error);
      throw error;
    }
  }

  /**
   * Verifica si ya existe un código de producto.
   */
  async existsByCodigo(codigoProducto: string): Promise<boolean> {
    try {
      const productsRef = collection(db, this.collectionName);

      const q = query(
        productsRef,
        where('codigoProducto', '==', codigoProducto)
      );

      const snapshot = await getDocs(q);

      return !snapshot.empty;
    } catch (error) {
      console.error('Error al validar código:', error);
      throw error;
    }
  }

  /**
   * Busca productos por código o descripción.
   * (Filtrado en memoria para simplificar el proyecto).
   */
  async searchProducts(text: string): Promise<Product[]> {
    const products = await this.getProducts();

    const filter = text.toLowerCase().trim();

    return products.filter(
      (product) =>
        product.codigoProducto.toLowerCase().includes(filter) ||
        product.descripcion.toLowerCase().includes(filter)
    );
  }
}
