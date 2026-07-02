import { Component, OnInit, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { TableModule } from 'primeng/table';
import { SelectModule } from 'primeng/select';
import { InputNumberModule } from 'primeng/inputnumber';
import { ButtonModule } from 'primeng/button';
import { SkeletonModule } from 'primeng/skeleton';
import { Car } from '../../core/models/car.models';
import { CarApiService } from '../../core/services/car-api.service';
import { BODY_TYPES, FUEL_TYPES } from '../../core/models/car.models';

@Component({
  selector: 'app-browse',
  standalone: true,
  imports: [
    RouterLink, FormsModule, TableModule, SelectModule,
    InputNumberModule, ButtonModule, SkeletonModule, CurrencyPipe
  ],
  template: `
    <div class="container browse">
      <h1 class="page-title">Browse Cars</h1>
      <p class="page-subtitle">Explore our full catalog of {{ cars().length }} vehicles</p>

      <div class="browse-layout">
        <aside class="filters">
          <h3>Filters</h3>
          <div class="field">
            <label>Body Type</label>
            <p-select [options]="bodyTypeOptions" [(ngModel)]="filters.bodyType" placeholder="Any" [showClear]="true" styleClass="w-full" />
          </div>
          <div class="field">
            <label>Fuel Type</label>
            <p-select [options]="fuelTypeOptions" [(ngModel)]="filters.fuelType" placeholder="Any" [showClear]="true" styleClass="w-full" />
          </div>
          <div class="field">
            <label>Max Price</label>
            <p-inputNumber [(ngModel)]="filters.maxPrice" [min]="10000" [max]="150000" mode="currency" currency="USD" styleClass="w-full" />
          </div>
          <div class="field">
            <label>Sort By</label>
            <p-select [options]="sortOptions" [(ngModel)]="filters.sortBy" styleClass="w-full" />
          </div>
          <p-button label="Apply Filters" icon="pi pi-filter" (onClick)="loadCars()" styleClass="w-full" />
        </aside>

        <div class="table-section">
          @if (loading()) {
            <p-skeleton height="400px" />
          } @else {
            <p-table [value]="cars()" [paginator]="true" [rows]="10" styleClass="p-datatable-sm">
              <ng-template pTemplate="header">
                <tr>
                  <th>Car</th>
                  <th>Price</th>
                  <th>Body</th>
                  <th>Fuel</th>
                  <th>Efficiency</th>
                  <th>Safety</th>
                  <th></th>
                </tr>
              </ng-template>
              <ng-template pTemplate="body" let-car>
                <tr>
                  <td>
                    <strong>{{ car.make }} {{ car.model }}</strong>
                    <br><small>{{ car.variant }}</small>
                  </td>
                  <td>{{ car.price | currency:'USD':'symbol':'1.0-0' }}</td>
                  <td>{{ car.bodyType }}</td>
                  <td>{{ car.fuelType }}</td>
                  <td>{{ car.mileage }} km/L</td>
                  <td>{{ car.safetyRating }}/5</td>
                  <td>
                    <p-button label="View" size="small" [routerLink]="['/cars', car.id]" />
                  </td>
                </tr>
              </ng-template>
            </p-table>
          }
        </div>
      </div>
    </div>
  `,
  styles: [`
    .browse { padding: 2rem 0 4rem; }
    .browse-layout { display: grid; grid-template-columns: 260px 1fr; gap: 2rem; }
    .filters {
      background: white; padding: 1.5rem; border-radius: 12px;
      border: 1px solid var(--border); height: fit-content; position: sticky; top: 80px;
    }
    .filters h3 { margin: 0 0 1rem; }
    .field { margin-bottom: 1rem; }
    .field label { display: block; margin-bottom: 0.5rem; font-weight: 500; font-size: 0.875rem; }
    .table-section { background: white; border-radius: 12px; border: 1px solid var(--border); overflow: hidden; }
    :host ::ng-deep .w-full { width: 100%; }
    @media (max-width: 768px) { .browse-layout { grid-template-columns: 1fr; } .filters { position: static; } }
  `]
})
export class BrowseComponent implements OnInit {
  cars = signal<Car[]>([]);
  loading = signal(true);
  filters = { bodyType: null as string | null, fuelType: null as string | null, maxPrice: null as number | null, sortBy: '' };

  bodyTypeOptions = BODY_TYPES.map(b => ({ label: b, value: b }));
  fuelTypeOptions = FUEL_TYPES.map(f => ({ label: f, value: f }));
  sortOptions = [
    { label: 'Make A-Z', value: '' },
    { label: 'Price: Low to High', value: 'price' },
    { label: 'Price: High to Low', value: 'price_desc' },
    { label: 'Safety', value: 'safety' },
    { label: 'Efficiency', value: 'mileage' },
    { label: 'Year', value: 'year' }
  ];

  constructor(private api: CarApiService) {}

  ngOnInit(): void { this.loadCars(); }

  loadCars(): void {
    this.loading.set(true);
    this.api.getCars({
      bodyType: this.filters.bodyType ?? undefined,
      fuelType: this.filters.fuelType ?? undefined,
      maxPrice: this.filters.maxPrice ?? undefined,
      sortBy: this.filters.sortBy || undefined
    }).subscribe({
      next: (cars) => { this.cars.set(cars); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }
}
