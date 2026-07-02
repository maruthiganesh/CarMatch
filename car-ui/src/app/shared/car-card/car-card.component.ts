import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { ProgressBarModule } from 'primeng/progressbar';
import { Car, CarRecommendation } from '../../core/models/car.models';

@Component({
  selector: 'app-car-card',
  standalone: true,
  imports: [RouterLink, CardModule, ButtonModule, TagModule, ProgressBarModule, CurrencyPipe],
  template: `
    <div class="car-card" [class.hero-match]="hero">
      <p-card>
        <ng-template pTemplate="header">
          <div class="img-wrap">
            <img [src]="car.imageUrl" [alt]="car.make + ' ' + car.model" />
            @if (matchPercent !== undefined) {
              <span class="match-badge">{{ matchPercent }}% match</span>
            }
          </div>
        </ng-template>
        <h3>{{ car.make }} {{ car.model }}</h3>
        <p class="variant">{{ car.variant }} · {{ car.year }}</p>
        <p class="price">{{ car.price | currency:'USD':'symbol':'1.0-0' }}</p>
        <div class="tags">
          <p-tag [value]="car.bodyType" severity="info" />
          <p-tag [value]="car.fuelType" />
        </div>
        @if (matchPercent !== undefined) {
          <p-progressBar [value]="matchPercent" [showValue]="false" styleClass="match-bar" />
        }
        @if (reasons?.length) {
          <div class="reasons">
            @for (reason of reasons; track reason) {
              <p-tag [value]="reason" severity="success" [rounded]="true" />
            }
          </div>
        }
        <div class="actions">
          <p-button label="View Details" [routerLink]="['/cars', car.id]" size="small" />
          @if (showFavorite) {
            <p-button
              [icon]="isFavorite ? 'pi pi-heart-fill' : 'pi pi-heart'"
              [severity]="isFavorite ? 'danger' : 'secondary'"
              [outlined]="!isFavorite"
              size="small"
              (onClick)="favoriteClick.emit(car)" />
          }
          @if (showCompare) {
            <p-button
              icon="pi pi-clone"
              [severity]="isInCompare ? 'info' : 'secondary'"
              [outlined]="!isInCompare"
              size="small"
              (onClick)="compareClick.emit(car)" />
          }
        </div>
      </p-card>
    </div>
  `,
  styles: [`
    .img-wrap { position: relative; }
    h3 { margin: 0 0 0.25rem; font-size: 1.125rem; }
    .variant { color: var(--text-muted); margin: 0 0 0.5rem; font-size: 0.875rem; }
    .price { font-size: 1.25rem; font-weight: 700; color: var(--primary); margin: 0 0 0.75rem; }
    .tags { display: flex; gap: 0.5rem; margin-bottom: 0.75rem; flex-wrap: wrap; }
    .reasons { display: flex; gap: 0.5rem; flex-wrap: wrap; margin: 0.75rem 0; }
    .actions { display: flex; gap: 0.5rem; margin-top: 1rem; flex-wrap: wrap; }
    :host ::ng-deep .match-bar { height: 6px; margin: 0.5rem 0; }
  `]
})
export class CarCardComponent {
  @Input({ required: true }) car!: Car;
  @Input() matchPercent?: number;
  @Input() reasons?: string[];
  @Input() hero = false;
  @Input() showFavorite = true;
  @Input() showCompare = true;
  @Input() isFavorite = false;
  @Input() isInCompare = false;
  @Output() favoriteClick = new EventEmitter<Car>();
  @Output() compareClick = new EventEmitter<Car>();

  static fromRecommendation(rec: CarRecommendation) {
    return rec;
  }
}
