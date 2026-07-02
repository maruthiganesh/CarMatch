import { Component, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DecimalPipe } from '@angular/common';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { ChartModule } from 'primeng/chart';
import { SkeletonModule } from 'primeng/skeleton';
import { MessageModule } from 'primeng/message';
import { CompareResult } from '../../core/models/car.models';
import { CarApiService } from '../../core/services/car-api.service';
import { StorageService } from '../../core/services/storage.service';

@Component({
  selector: 'app-compare',
  standalone: true,
  imports: [
    RouterLink, DecimalPipe, TableModule, ButtonModule,
    ChartModule, SkeletonModule, MessageModule
  ],
  template: `
    <div class="container compare">
      <h1 class="page-title">Compare Cars</h1>
      <p class="page-subtitle">Side-by-side comparison of up to 3 vehicles</p>

      @if (compareIds().length < 2) {
        <p-message severity="info" text="Select at least 2 cars from results or browse to compare. Use the clone icon on car cards." styleClass="mb-3" />
        <p-button label="Browse Cars" icon="pi pi-search" routerLink="/browse" />
      } @else if (loading()) {
        <p-skeleton height="400px" />
      } @else if (result()) {
        <div class="compare-header">
          <p-button label="Clear Selection" icon="pi pi-times" [outlined]="true" severity="danger" (onClick)="clear()" />
        </div>

        <div class="compare-table-wrap">
          <table class="compare-table">
            <thead>
              <tr>
                <th>Spec</th>
                @for (car of result()!.cars; track car.id) {
                  <th>
                    <img [src]="car.imageUrl" [alt]="car.make" class="compare-img" />
                    <div>{{ car.make }} {{ car.model }}</div>
                    <small>{{ car.variant }}</small>
                  </th>
                }
              </tr>
            </thead>
            <tbody>
              @for (row of result()!.rows; track row.label) {
                <tr>
                  <td class="label">{{ row.label }}</td>
                  @for (val of row.values; track $index) {
                    <td [class.best]="row.bestIndex === $index.toString()">{{ val }}</td>
                  }
                </tr>
              }
            </tbody>
          </table>
        </div>

        @if (barChartData()) {
          <div class="chart-section">
            <h2>Score Comparison</h2>
            <p-chart type="bar" [data]="barChartData()" [options]="barChartOptions" height="300px" />
          </div>
        }
      }
    </div>
  `,
  styles: [`
    .compare { padding: 2rem 0 4rem; }
    .compare-header { margin-bottom: 1.5rem; }
    .compare-table-wrap { overflow-x: auto; background: white; border-radius: 12px; border: 1px solid var(--border); }
    .compare-table { width: 100%; border-collapse: collapse; }
    .compare-table th, .compare-table td { padding: 1rem; text-align: center; border-bottom: 1px solid var(--border); }
    .compare-table th:first-child, .compare-table td.label { text-align: left; font-weight: 600; background: var(--surface); }
    .compare-table td.best { background: #ecfdf5; font-weight: 600; color: #059669; }
    .compare-img { width: 120px; height: 80px; object-fit: cover; border-radius: 8px; margin-bottom: 0.5rem; }
    .chart-section { margin-top: 2rem; background: white; padding: 2rem; border-radius: 12px; border: 1px solid var(--border); }
    :host ::ng-deep .mb-3 { margin-bottom: 1rem; display: block; }
  `]
})
export class CompareComponent implements OnInit {
  compareIds = signal<number[]>([]);
  result = signal<CompareResult | null>(null);
  loading = signal(false);
  barChartData = signal<any>(null);
  barChartOptions = {
    plugins: { legend: { position: 'top' as const } },
    scales: { y: { beginAtZero: true } }
  };

  constructor(private api: CarApiService, private storage: StorageService) {}

  ngOnInit(): void {
    this.compareIds.set(this.storage.getCompareSelection());
    if (this.compareIds().length >= 2) this.loadCompare();
  }

  loadCompare(): void {
    this.loading.set(true);
    this.api.compareCars(this.compareIds()).subscribe({
      next: (result) => {
        this.result.set(result);
        this.buildBarChart(result);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  clear(): void {
    this.storage.clearCompare();
    this.compareIds.set([]);
    this.result.set(null);
  }

  private buildBarChart(result: CompareResult): void {
    const labels = result.cars.map(c => `${c.make} ${c.model}`);
    const metrics = ['Price', 'Fuel Efficiency', 'Safety Rating', 'Horsepower'];
    const colors = ['#4f46e5', '#7c3aed', '#2563eb'];

    const datasets = result.cars.map((car, i) => ({
      label: labels[i],
      data: [
        car.price / 1000,
        car.mileage,
        car.safetyRating,
        car.spec?.horsepower ?? 0
      ],
      backgroundColor: colors[i % colors.length]
    }));

    this.barChartData.set({ labels: metrics, datasets });
  }
}
