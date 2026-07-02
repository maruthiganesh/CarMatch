import { Component, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { CarCardComponent } from '../../shared/car-card/car-card.component';
import { StorageService } from '../../core/services/storage.service';
import { Car } from '../../core/models/car.models';
import { MessageService } from 'primeng/api';

@Component({
  selector: 'app-favorites',
  standalone: true,
  imports: [RouterLink, ButtonModule, CarCardComponent],
  template: `
    <div class="container favorites">
      <h1 class="page-title">My Favorites</h1>
      <p class="page-subtitle">Your saved cars (up to 5)</p>

      @if (favorites().length === 0) {
        <div class="empty">
          <i class="pi pi-heart" style="font-size: 3rem; color: var(--text-muted)"></i>
          <p>No favorites yet. Heart a car from your results to save it here.</p>
          <p-button label="Find My Car" icon="pi pi-arrow-right" routerLink="/wizard" />
        </div>
      } @else {
        <div class="grid-3">
          @for (car of favorites(); track car.id) {
            <app-car-card
              [car]="car"
              [isFavorite]="true"
              [isInCompare]="isCompare(car.id)"
              (favoriteClick)="remove($event)"
              (compareClick)="toggleCompare($event)" />
          }
        </div>
      }
    </div>
  `,
  styles: [`
    .favorites { padding: 2rem 0 4rem; }
    .empty { text-align: center; padding: 4rem 2rem; color: var(--text-muted); }
    .empty p { margin: 1rem 0 1.5rem; }
  `]
})
export class FavoritesComponent implements OnInit {
  favorites = signal<Car[]>([]);

  constructor(private storage: StorageService, private messages: MessageService) {}

  ngOnInit(): void {
    this.favorites.set(this.storage.getFavorites());
  }

  remove(car: Car): void {
    this.storage.removeFavorite(car.id);
    this.favorites.set(this.storage.getFavorites());
  }

  isCompare(id: number): boolean {
    return this.storage.getCompareSelection().includes(id);
  }

  toggleCompare(car: Car): void {
    this.storage.toggleCompare(car.id);
    this.messages.add({ severity: 'info', summary: 'Compare', detail: 'Car added to comparison' });
  }
}
