import { Component, OnInit, computed, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { SelectModule } from 'primeng/select';
import { PanelModule } from 'primeng/panel';
import { SliderModule } from 'primeng/slider';
import { MessageModule } from 'primeng/message';
import { SkeletonModule } from 'primeng/skeleton';
import { MessageService } from 'primeng/api';
import { CarCardComponent } from '../../shared/car-card/car-card.component';
import { AppStateService } from '../../core/services/app-state.service';
import { CarApiService } from '../../core/services/car-api.service';
import { StorageService } from '../../core/services/storage.service';
import { BuyerPreferences, Car, CarRecommendation } from '../../core/models/car.models';

@Component({
  selector: 'app-results',
  standalone: true,
  imports: [
    RouterLink,
    FormsModule,
    ButtonModule,
    SelectModule,
    PanelModule,
    SliderModule,
    MessageModule,
    SkeletonModule,
    CarCardComponent,
    DatePipe
  ],
  template: `
    <div class="container results">
      <div class="header-row">
        <div>
          <h1 class="page-title">Your Top Matches</h1>
          <p class="page-subtitle">Based on your preferences — here are the best cars for you</p>
        </div>
        <div class="header-actions">
          <p-select [options]="sortOptions" [(ngModel)]="sortBy" (ngModelChange)="applySort()" placeholder="Sort by" styleClass="sort-select" />
          <p-button label="New Search" icon="pi pi-refresh" [outlined]="true" routerLink="/wizard" />
        </div>
      </div>

      @if (state.resultMessage()) {
        <p-message [severity]="state.relaxedFilters() ? 'warn' : 'info'" [text]="state.resultMessage()!" styleClass="mb-3" />
      }

      <p-panel header="Adjust Priorities" [toggleable]="true" [collapsed]="true" styleClass="priority-panel">
        <p class="hint">Tweak your priorities and refresh results without redoing the questionnaire</p>
        @for (key of priorityKeys; track key) {
          <div class="field">
            <label>{{ priorityLabels[key] }}: {{ prefs.priorities[key] }}</label>
            <p-slider [(ngModel)]="prefs.priorities[key]" [min]="0" [max]="10" [step]="1" />
          </div>
        }
        <p-button label="Update Results" icon="pi pi-sync" [loading]="refreshing()" (onClick)="refreshResults()" />
      </p-panel>

      @if (loading()) {
        <div class="grid-3">
          @for (i of [1,2,3]; track i) {
            <p-skeleton height="320px" borderRadius="12px" />
          }
        </div>
      } @else if (sortedRecs().length === 0) {
        <div class="empty">
          <p>No recommendations yet. <a routerLink="/wizard">Start the questionnaire</a></p>
        </div>
      } @else {
        <h2 class="section-title">Top 3 Picks</h2>
        <div class="grid-3 hero-grid">
          @for (rec of top3(); track rec.car.id) {
            <app-car-card
              [car]="rec.car"
              [matchPercent]="rec.matchPercent"
              [reasons]="rec.matchReasons"
              [hero]="true"
              [isFavorite]="isFav(rec.car.id)"
              [isInCompare]="isCompare(rec.car.id)"
              (favoriteClick)="toggleFav($event)"
              (compareClick)="toggleCompare($event)" />
          }
        </div>

        @if (rest().length > 0) {
          <div class="expand-section">
            <p-button
              [label]="showAll() ? 'Show Less' : 'See All Matches (' + rest().length + ' more)'"
              [icon]="showAll() ? 'pi pi-chevron-up' : 'pi pi-chevron-down'"
              [text]="true"
              (onClick)="showAll.set(!showAll())" />
          </div>
          @if (showAll()) {
            <div class="grid-3">
              @for (rec of rest(); track rec.car.id) {
                <app-car-card
                  [car]="rec.car"
                  [matchPercent]="rec.matchPercent"
                  [reasons]="rec.matchReasons"
                  [isFavorite]="isFav(rec.car.id)"
                  [isInCompare]="isCompare(rec.car.id)"
                  (favoriteClick)="toggleFav($event)"
                  (compareClick)="toggleCompare($event)" />
              }
            </div>
          }
        }

        @if (history().length > 0) {
          <div class="history-section">
            <h2 class="section-title">Search History</h2>
            @for (entry of history(); track entry.id) {
              <div class="history-item">
                <div>
                  <strong>{{ entry.label }}</strong>
                  <small>{{ entry.timestamp | date:'medium' }}</small>
                </div>
                <div class="history-actions">
                  <p-button label="Re-run" size="small" [text]="true" (onClick)="rerunHistory(entry.preferences)" />
                  <p-button icon="pi pi-trash" size="small" severity="danger" [text]="true" (onClick)="deleteHistory(entry.id)" />
                </div>
              </div>
            }
          </div>
        }
      }
    </div>
  `,
  styles: [`
    .results { padding: 2rem 0 4rem; }
    .header-row { display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 1rem; margin-bottom: 1rem; }
    .header-actions { display: flex; gap: 0.75rem; align-items: center; }
    .section-title { font-size: 1.25rem; margin: 2rem 0 1rem; }
    .hero-grid { margin-bottom: 1rem; }
    .expand-section { text-align: center; margin: 1rem 0; }
    .field { margin-bottom: 1rem; }
    .field label { display: block; margin-bottom: 0.5rem; font-weight: 500; }
    .hint { color: var(--text-muted); font-size: 0.875rem; margin-bottom: 1rem; }
    .empty { text-align: center; padding: 4rem; color: var(--text-muted); }
    .history-section { margin-top: 3rem; padding-top: 2rem; border-top: 1px solid var(--border); }
    .history-item {
      display: flex; justify-content: space-between; align-items: center;
      padding: 0.75rem 1rem; background: white; border-radius: 8px;
      border: 1px solid var(--border); margin-bottom: 0.5rem;
    }
    .history-item small { display: block; color: var(--text-muted); font-size: 0.8rem; }
    .history-actions { display: flex; gap: 0.25rem; }
    :host ::ng-deep .mb-3 { margin-bottom: 1rem; display: block; }
  `]
})
export class ResultsComponent implements OnInit {
  loading = signal(false);
  refreshing = signal(false);
  showAll = signal(false);
  sortBy = 'match';
  prefs!: BuyerPreferences;

  sortOptions = [
    { label: 'Match %', value: 'match' },
    { label: 'Price: Low to High', value: 'price' },
    { label: 'Price: High to Low', value: 'price_desc' },
    { label: 'Safety', value: 'safety' },
    { label: 'Fuel Efficiency', value: 'mileage' }
  ];

  priorityKeys = ['budget', 'fuelEfficiency', 'safety', 'performance', 'space'] as const;
  priorityLabels: Record<string, string> = {
    budget: 'Budget Fit', fuelEfficiency: 'Fuel Efficiency',
    safety: 'Safety', performance: 'Performance', space: 'Space'
  };

  sortedRecs = signal<CarRecommendation[]>([]);
  top3 = computed(() => this.sortedRecs().slice(0, 3));
  rest = computed(() => this.sortedRecs().slice(3));
  history = computed(() => this.storage.getSearchHistory());

  constructor(
    public state: AppStateService,
    private api: CarApiService,
    private storage: StorageService,
    private router: Router,
    private messages: MessageService
  ) {}

  ngOnInit(): void {
    this.prefs = { ...this.state.preferences(), priorities: { ...this.state.preferences().priorities } };
    const recs = this.state.recommendations();
    if (recs.length === 0) {
      this.router.navigate(['/wizard']);
      return;
    }
    this.sortedRecs.set([...recs]);
  }

  applySort(): void {
    const recs = [...this.state.recommendations()];
    switch (this.sortBy) {
      case 'price': recs.sort((a, b) => a.car.price - b.car.price); break;
      case 'price_desc': recs.sort((a, b) => b.car.price - a.car.price); break;
      case 'safety': recs.sort((a, b) => b.car.safetyRating - a.car.safetyRating); break;
      case 'mileage': recs.sort((a, b) => b.car.mileage - a.car.mileage); break;
      default: recs.sort((a, b) => b.matchPercent - a.matchPercent);
    }
    this.sortedRecs.set(recs);
  }

  refreshResults(): void {
    this.refreshing.set(true);
    this.state.setPreferences(this.prefs);
    this.storage.savePreferences(this.prefs);
    this.api.getRecommendations(this.prefs).subscribe({
      next: (result) => {
        this.state.setResults(result.recommendations, result.relaxedFilters, result.message);
        this.sortedRecs.set([...result.recommendations]);
        this.applySort();
        this.refreshing.set(false);
      },
      error: () => {
        this.refreshing.set(false);
        this.messages.add({ severity: 'error', summary: 'Error', detail: 'Failed to refresh results' });
      }
    });
  }

  isFav(id: number): boolean { return this.storage.isFavorite(id); }
  isCompare(id: number): boolean { return this.storage.getCompareSelection().includes(id); }

  toggleFav(car: Car): void {
    const added = this.storage.toggleFavorite(car);
    if (!added && !this.isFav(car.id)) {
      this.messages.add({ severity: 'warn', summary: 'Limit', detail: 'Maximum 5 favorites' });
    }
  }

  toggleCompare(car: Car): void {
    const ids = this.storage.toggleCompare(car.id);
    if (!ids.includes(car.id) && this.storage.getCompareSelection().length >= 3) {
      this.messages.add({ severity: 'warn', summary: 'Limit', detail: 'Maximum 3 cars for comparison' });
    }
  }

  rerunHistory(prefs: BuyerPreferences): void {
    this.prefs = { ...prefs, priorities: { ...prefs.priorities } };
    this.state.setPreferences(this.prefs);
    this.refreshResults();
  }

  deleteHistory(id: string): void {
    this.storage.removeHistoryEntry(id);
  }
}
