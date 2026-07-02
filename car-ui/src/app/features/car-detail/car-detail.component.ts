import { Component, OnInit, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CurrencyPipe } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { RatingModule } from 'primeng/rating';
import { TagModule } from 'primeng/tag';
import { SkeletonModule } from 'primeng/skeleton';
import { ChartModule } from 'primeng/chart';
import { FormsModule } from '@angular/forms';
import { MessageService } from 'primeng/api';
import { CarApiService } from '../../core/services/car-api.service';
import { StorageService } from '../../core/services/storage.service';
import { AppStateService } from '../../core/services/app-state.service';
import { Car, CarRecommendation } from '../../core/models/car.models';

@Component({
  selector: 'app-car-detail',
  standalone: true,
  imports: [
    RouterLink, CurrencyPipe, ButtonModule, RatingModule, TagModule,
    SkeletonModule, ChartModule, FormsModule
  ],
  template: `
    <div class="container detail">
      @if (loading()) {
        <p-skeleton height="400px" borderRadius="12px" />
      } @else if (car()) {
        <div class="detail-grid">
          <div class="image-section">
            <img [src]="car()!.imageUrl" [alt]="car()!.make + ' ' + car()!.model" />
          </div>
          <div class="info-section">
            <h1>{{ car()!.make }} {{ car()!.model }}</h1>
            <p class="variant">{{ car()!.variant }} · {{ car()!.year }}</p>
            <p class="price">{{ car()!.price | currency:'USD':'symbol':'1.0-0' }}</p>

            @if (recommendation()) {
              <div class="match-info">
                <span class="match-pct">{{ recommendation()!.matchPercent }}% Match</span>
                <div class="reasons">
                  @for (r of recommendation()!.matchReasons; track r) {
                    <p-tag [value]="r" severity="success" [rounded]="true" />
                  }
                </div>
              </div>
            }

            <div class="specs-grid">
              <div class="spec"><label>Body</label><span>{{ car()!.bodyType }}</span></div>
              <div class="spec"><label>Fuel</label><span>{{ car()!.fuelType }}</span></div>
              <div class="spec"><label>Transmission</label><span>{{ car()!.transmission }}</span></div>
              <div class="spec"><label>Efficiency</label><span>{{ car()!.mileage }} km/L</span></div>
              <div class="spec"><label>Seating</label><span>{{ car()!.seatingCapacity }} seats</span></div>
              <div class="spec">
                <label>Safety</label>
                <p-rating [ngModel]="car()!.safetyRating" [readonly]="true" [stars]="5" />
              </div>
            </div>

            @if (car()!.spec) {
              <h3>Specifications</h3>
              <div class="specs-grid">
                <div class="spec"><label>Engine</label><span>{{ car()!.spec!.engine }}</span></div>
                <div class="spec"><label>Horsepower</label><span>{{ car()!.spec!.horsepower }} hp</span></div>
                <div class="spec"><label>Boot Space</label><span>{{ car()!.spec!.bootSpace }} L</span></div>
              </div>
              <p class="features"><strong>Features:</strong> {{ car()!.spec!.features }}</p>
            }

            <div class="actions">
              <p-button
                [label]="isFavorite() ? 'Remove from Favorites' : 'Add to Favorites'"
                [icon]="isFavorite() ? 'pi pi-heart-fill' : 'pi pi-heart'"
                [severity]="isFavorite() ? 'danger' : 'primary'"
                (onClick)="toggleFavorite()" />
              <p-button label="Add to Compare" icon="pi pi-clone" [outlined]="true" (onClick)="toggleCompare()" />
              <p-button label="Back to Results" icon="pi pi-arrow-left" [text]="true" routerLink="/results" />
            </div>
          </div>
        </div>

        @if (chartData()) {
          <div class="chart-section">
            <h2>Score Breakdown</h2>
            <p-chart type="radar" [data]="chartData()" [options]="chartOptions" height="350px" />
          </div>
        }
      }
    </div>
  `,
  styles: [`
    .detail { padding: 2rem 0 4rem; }
    .detail-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 2rem; }
    .image-section img { width: 100%; border-radius: 12px; object-fit: cover; max-height: 400px; }
    h1 { margin: 0 0 0.25rem; }
    .variant { color: var(--text-muted); margin: 0 0 0.5rem; }
    .price { font-size: 2rem; font-weight: 700; color: var(--primary); margin: 0 0 1rem; }
    .match-info { margin-bottom: 1.5rem; }
    .match-pct { font-size: 1.25rem; font-weight: 600; color: var(--primary); }
    .reasons { display: flex; gap: 0.5rem; flex-wrap: wrap; margin-top: 0.5rem; }
    .specs-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; margin-bottom: 1.5rem; }
    .spec label { display: block; font-size: 0.8rem; color: var(--text-muted); margin-bottom: 0.25rem; }
    .spec span { font-weight: 500; }
    .features { color: var(--text-muted); line-height: 1.6; }
    .actions { display: flex; gap: 0.75rem; flex-wrap: wrap; margin-top: 1.5rem; }
    .chart-section { margin-top: 3rem; background: white; padding: 2rem; border-radius: 12px; border: 1px solid var(--border); }
    .chart-section h2 { margin: 0 0 1rem; }
    @media (max-width: 768px) { .detail-grid { grid-template-columns: 1fr; } }
  `]
})
export class CarDetailComponent implements OnInit {
  car = signal<Car | null>(null);
  recommendation = signal<CarRecommendation | null>(null);
  loading = signal(true);
  chartData = signal<any>(null);
  chartOptions = {
    plugins: { legend: { display: false } },
    scales: { r: { min: 0, max: 1, ticks: { stepSize: 0.2 } } }
  };

  constructor(
    private route: ActivatedRoute,
    private api: CarApiService,
    private storage: StorageService,
    private state: AppStateService,
    private messages: MessageService
  ) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    const rec = this.state.recommendations().find(r => r.car.id === id);
    if (rec) {
      this.recommendation.set(rec);
      this.buildChart(rec);
    }

    this.api.getCarById(id).subscribe({
      next: (car) => {
        this.car.set(car);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  isFavorite(): boolean {
    return this.car() ? this.storage.isFavorite(this.car()!.id) : false;
  }

  toggleFavorite(): void {
    const c = this.car();
    if (!c) return;
    const added = this.storage.toggleFavorite(c);
    if (!added && !this.isFavorite()) {
      this.messages.add({ severity: 'warn', summary: 'Limit', detail: 'Maximum 5 favorites' });
    }
  }

  toggleCompare(): void {
    const c = this.car();
    if (!c) return;
    this.storage.toggleCompare(c.id);
    this.messages.add({ severity: 'info', summary: 'Compare', detail: 'Car added to comparison' });
  }

  private buildChart(rec: CarRecommendation): void {
    const s = rec.subScores;
    this.chartData.set({
      labels: ['Budget', 'Fuel Eff.', 'Safety', 'Performance', 'Space'],
      datasets: [{
        label: 'Score',
        data: [s.budget, s.fuelEfficiency, s.safety, s.performance, s.space],
        backgroundColor: 'rgba(79, 70, 229, 0.2)',
        borderColor: '#4f46e5',
        pointBackgroundColor: '#4f46e5'
      }]
    });
  }
}
