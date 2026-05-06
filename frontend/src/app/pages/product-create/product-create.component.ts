import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ProductService } from '../../core/product.service';

@Component({
  selector: 'app-product-create',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './product-create.component.html',
  styleUrl: './product-create.component.scss'
})
export class ProductCreateComponent {
  private readonly fb = inject(FormBuilder);
  private readonly products = inject(ProductService);
  private readonly router = inject(Router);

  readonly error = signal<string | null>(null);
  readonly loading = signal(false);

  readonly form = this.fb.nonNullable.group({
    nombre: ['', Validators.required],
    categoria: ['', Validators.required],
    stockActual: [0, [Validators.required, Validators.min(0)]],
    stockMinimo: [0, [Validators.required, Validators.min(0)]],
    precio: [0.01, [Validators.required, Validators.min(0.01)]]
  });

  submit(): void {
    this.error.set(null);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    this.loading.set(true);
    this.products
      .create({
        nombre: v.nombre.trim(),
        categoria: v.categoria.trim(),
        stockActual: v.stockActual,
        stockMinimo: v.stockMinimo,
        precio: v.precio
      })
      .subscribe({
        next: () => void this.router.navigateByUrl('/products'),
        error: (err) => {
          this.loading.set(false);
          this.error.set(err?.error?.error ?? 'No se pudo crear el producto');
        },
        complete: () => this.loading.set(false)
      });
  }
}
