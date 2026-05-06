import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Product, ProductService } from '../../core/product.service';

@Component({
  selector: 'app-product-stock',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './product-stock.component.html',
  styleUrl: './product-stock.component.scss'
})
export class ProductStockComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly products = inject(ProductService);

  readonly product = signal<Product | null>(null);
  readonly error = signal<string | null>(null);
  readonly loading = signal(true);
  readonly saving = signal(false);

  private productId = 0;

  readonly form = this.fb.nonNullable.group({
    stockActual: [0, [Validators.required, Validators.min(0)]]
  });

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (!Number.isFinite(id)) {
      this.error.set('ID inválido');
      this.loading.set(false);
      return;
    }
    this.productId = id;
    this.products.get(id).subscribe({
      next: (p) => {
        this.product.set(p);
        this.form.patchValue({ stockActual: p.stockActual });
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set(err?.error?.error ?? 'Producto no encontrado');
        this.loading.set(false);
      }
    });
  }

  submit(): void {
    this.error.set(null);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.saving.set(true);
    this.products.updateStock(this.productId, this.form.controls.stockActual.value).subscribe({
      next: (p) => {
        this.error.set(null);
        this.product.set(p);
        this.saving.set(false);
      },
      error: (err) => {
        this.saving.set(false);
        this.error.set(err?.error?.error ?? 'No se pudo actualizar');
      }
    });
  }
}
