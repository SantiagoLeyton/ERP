import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface Product {
  id: number;
  nombre: string;
  categoria: string;
  stockActual: number;
  stockMinimo: number;
  precio: number;
  fechaCreacion: string;
}

export interface ProductPayload {
  nombre: string;
  categoria: string;
  stockActual: number;
  stockMinimo: number;
  precio: number;
}

@Injectable({ providedIn: 'root' })
export class ProductService {
  private readonly base = `${environment.apiUrl}/api/products`;

  constructor(private readonly http: HttpClient) {}

  list(): Observable<Product[]> {
    return this.http.get<Product[]>(this.base);
  }

  get(id: number): Observable<Product> {
    return this.http.get<Product>(`${this.base}/${id}`);
  }

  create(body: ProductPayload): Observable<Product> {
    return this.http.post<Product>(this.base, body);
  }

  updateStock(id: number, stockActual: number): Observable<Product> {
    return this.http.patch<Product>(`${this.base}/${id}/stock`, { stockActual });
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }
}
