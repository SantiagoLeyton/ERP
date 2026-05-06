import { DecimalPipe } from '@angular/common';
import { Component, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { Product, ProductService } from '../../core/product.service';

@Component({
  selector: 'app-product-list',
  imports: [RouterLink, DecimalPipe],
  templateUrl: './product-list.component.html',
  styleUrl: './product-list.component.scss'
})
export class ProductListComponent implements OnInit {
  readonly items = signal<Product[]>([]);
  readonly error = signal<string | null>(null);
  readonly loading = signal(true);

  constructor(
    private readonly products: ProductService,
    protected readonly auth: AuthService
  ) {}

  ngOnInit(): void {
    this.reload();
  }

  reload(): void {
    this.loading.set(true);
    this.error.set(null);
    this.products.list().subscribe({
      next: (rows) => {
        this.items.set(rows);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set(err?.error?.error ?? 'Error al cargar productos');
        this.loading.set(false);
      }
    });
  }

  remove(p: Product): void {
    if (!confirm(`¿Eliminar «${p.nombre}»?`)) {
      return;
    }
    this.products.delete(p.id).subscribe({
      next: () => this.reload(),
      error: (err) => alert(err?.error?.error ?? 'No se pudo eliminar')
    });
  }
}
