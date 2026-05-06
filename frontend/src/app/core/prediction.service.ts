import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface Prediction {
  id: number;
  productoId: number;
  productoNombre: string;
  demandaPromedioMensual: number;
  stockActual: number;
  stockMinimo: number;
  mesesEstimados: number | null;
  recomendacion: string;
  fechaPrediccion: string;
}

@Injectable({ providedIn: 'root' })
export class PredictionService {
  private readonly base = `${environment.apiUrl}/api/predictions`;

  constructor(private readonly http: HttpClient) {}

  list(): Observable<Prediction[]> {
    return this.http.get<Prediction[]>(this.base);
  }

  getByProduct(productId: number): Observable<Prediction> {
    return this.http.get<Prediction>(`${this.base}/product/${productId}`);
  }

  generate(productId: number, demandaPromedioMensual: number): Observable<Prediction> {
    return this.http.post<Prediction>(`${this.base}/product/${productId}`, {
      demandaPromedioMensual
    });
  }
}
