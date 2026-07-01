import { Timestamp } from 'firebase/firestore';

export interface Product {
  id?: string;

  codigoProducto: string;

  descripcion: string;

  precio: number;

  existencias: number;

  fotoURL: string;

  cloudinaryPublicId: string;

  fechaCreacion?: Timestamp;

  fechaActualizacion?: Timestamp;
}