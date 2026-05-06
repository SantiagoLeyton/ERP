import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Prediction, PredictionService } from '../../core/prediction.service';
import { Product, ProductService } from '../../core/product.service';

@Component({
  selector: 'app-predictions',
  imports: [ReactiveFormsModule, RouterLink, DecimalPipe, DatePipe],
  templateUrl: './predictions.component.html',
  styleUrl: './predictions.component.scss'
})
export class PredictionsComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly productService = inject(ProductService);
  private readonly predictionService = inject(PredictionService);

  readonly products = signal<Product[]>([]);
  readonly predictions = signal<Prediction[]>([]);
  readonly latest = signal<Prediction | null>(null);
  readonly error = signal<string | null>(null);
  readonly loading = signal(true);
  readonly generating = signal(false);

  readonly form = this.fb.nonNullable.group({
    productId: [null as number | null, Validators.required],
    demandaPromedioMensual: [1, [Validators.required, Validators.min(0.0001)]]
  });

  ngOnInit(): void {
    this.productService.list().subscribe({
      next: (rows) => {
        this.products.set(rows);
        if (rows.length && this.form.controls.productId.value == null) {
          this.form.patchValue({ productId: rows[0].id });
          this.refreshLatest(rows[0].id);
        }
        this.loading.set(false);
        this.refreshList();
      },
      error: (err) => {
        this.error.set(err?.error?.error ?? 'Error al cargar productos');
        this.loading.set(false);
      }
    });
  }

  refreshList(): void {
    this.predictionService.list().subscribe({
      next: (rows) => this.predictions.set(rows),
      error: () => {
        /* list may fail if unauthorized; ignore */
      }
    });
  }

  onProductChange(): void {
    const id = this.form.controls.productId.value;
    if (id != null) {
      this.refreshLatest(id);
    }
  }

  private refreshLatest(productId: number): void {
    this.predictionService.getByProduct(productId).subscribe({
      next: (p) => this.latest.set(p),
      error: () => this.latest.set(null)
    });
  }

  generate(): void {
    this.error.set(null);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { productId, demandaPromedioMensual } = this.form.getRawValue();
    if (productId == null) {
      return;
    }
    this.generating.set(true);
    this.predictionService.generate(productId, demandaPromedioMensual).subscribe({
      next: (p) => {
        this.latest.set(p);
        this.refreshList();
        this.generating.set(false);
      },
      error: (err) => {
        this.generating.set(false);
        this.error.set(err?.error?.error ?? 'No se pudo generar la predicción');
      }
    });
  }
}
