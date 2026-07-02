import { Component, computed } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { BadgeModule } from 'primeng/badge';
import { StorageService } from '../../core/services/storage.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, ButtonModule, BadgeModule],
  template: `
    <nav class="navbar">
      <div class="container nav-inner">
        <a routerLink="/" class="brand">
          <i class="pi pi-car"></i>
          CarMatch
        </a>
        <div class="nav-links">
          <a routerLink="/wizard" routerLinkActive="active">Find My Car</a>
          <a routerLink="/browse" routerLinkActive="active">Browse</a>
          <a routerLink="/compare" routerLinkActive="active">
            Compare
            @if (compareCount() > 0) {
              <span class="count-badge">{{ compareCount() }}</span>
            }
          </a>
          <a routerLink="/favorites" routerLinkActive="active">
            Favorites
            @if (favCount() > 0) {
              <span class="count-badge">{{ favCount() }}</span>
            }
          </a>
        </div>
      </div>
    </nav>
  `,
  styles: [`
    .navbar {
      background: white;
      border-bottom: 1px solid var(--border);
      position: sticky;
      top: 0;
      z-index: 100;
    }
    .nav-inner {
      display: flex;
      align-items: center;
      justify-content: space-between;
      height: 64px;
    }
    .brand {
      font-size: 1.25rem;
      font-weight: 700;
      color: var(--primary);
      text-decoration: none;
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }
    .nav-links {
      display: flex;
      gap: 1.5rem;
      align-items: center;
    }
    .nav-links a {
      text-decoration: none;
      color: var(--text-muted);
      font-weight: 500;
      position: relative;
      padding: 0.25rem 0;
    }
    .nav-links a:hover, .nav-links a.active {
      color: var(--primary);
    }
    .count-badge {
      background: var(--primary);
      color: white;
      font-size: 0.7rem;
      padding: 0.1rem 0.4rem;
      border-radius: 10px;
      margin-left: 0.25rem;
    }
    @media (max-width: 640px) {
      .nav-links { gap: 0.75rem; font-size: 0.875rem; }
    }
  `]
})
export class NavbarComponent {
  favCount = computed(() => this.storage.getFavorites().length);
  compareCount = computed(() => this.storage.getCompareSelection().length);

  constructor(private storage: StorageService) {}
}
