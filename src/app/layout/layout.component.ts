import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { AuthService } from '../core/auth.service';
import { ProductoService } from '../core/api.services';

@Component({
  selector: 'app-layout',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './layout.component.html',
  styleUrl: './layout.component.css'
})
export class LayoutComponent implements OnInit {
  auth = inject(AuthService);
  private productoService = inject(ProductoService);
  private router = inject(Router);
  private destroyRef = inject(DestroyRef);

  totalAlertas = signal(0);
  menuAbierto = signal(false);

  ngOnInit(): void {
    this.cargarAlertas();
    // La suscripción se cancela al destruir el layout (p. ej. al cerrar sesión),
    // así no se acumulan suscripciones ni se consultan alertas sin token.
    this.router.events
      .pipe(filter(e => e instanceof NavigationEnd), takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        this.menuAbierto.set(false);
        this.cargarAlertas();
      });
  }

  private cargarAlertas(): void {
    if (!this.auth.estaAutenticado()) return;
    // Si la consulta falla no se conserva el número anterior (sería un dato desactualizado).
    this.productoService.alertas().subscribe({ next: a => this.totalAlertas.set(a.length), error: () => this.totalAlertas.set(0) });
  }
}
