import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { DecimalPipe } from '@angular/common';

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [RouterLink, ButtonModule],
  template: `
    <div class="container">
      <div class="hero-card">
        <h1>Find Your Perfect Car</h1>
        <p>Answer a few quick questions and we'll match you with the best cars for your needs, budget, and lifestyle.</p>
        <div class="cta-group">
          <p-button label="Start Questionnaire" icon="pi pi-arrow-right" routerLink="/wizard" size="large" />
          <p-button label="Browse All Cars" icon="pi pi-search" routerLink="/browse" size="large" [outlined]="true" styleClass="browse-btn" />
        </div>
      </div>

      <div class="features">
        <div class="feature">
          <i class="pi pi-sliders-h"></i>
          <h3>Smart Matching</h3>
          <p>Our engine scores 45+ cars against your priorities — budget, safety, efficiency, and more.</p>
        </div>
        <div class="feature">
          <i class="pi pi-chart-bar"></i>
          <h3>Clear Reasons</h3>
          <p>See exactly why each car made your shortlist with match scores and explanations.</p>
        </div>
        <div class="feature">
          <i class="pi pi-clone"></i>
          <h3>Compare & Decide</h3>
          <p>Side-by-side comparison and favorites help you go from confused to confident.</p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .cta-group {
      display: flex;
      gap: 1rem;
      justify-content: center;
      flex-wrap: wrap;
    }
    :host ::ng-deep .browse-btn {
      background: rgba(255,255,255,0.15) !important;
      border-color: white !important;
      color: white !important;
    }
    .features {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 2rem;
      padding: 3rem 0;
    }
    .feature {
      text-align: center;
      padding: 1.5rem;
    }
    .feature i {
      font-size: 2rem;
      color: var(--primary);
      margin-bottom: 1rem;
    }
    .feature h3 { margin: 0 0 0.5rem; }
    .feature p { color: var(--text-muted); margin: 0; }
  `]
})
export class LandingComponent {}
