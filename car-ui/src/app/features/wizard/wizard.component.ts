import { Component, OnInit, signal } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { StepsModule } from 'primeng/steps';
import { ButtonModule } from 'primeng/button';
import { InputNumberModule } from 'primeng/inputnumber';
import { SelectButtonModule } from 'primeng/selectbutton';
import { MultiSelectModule } from 'primeng/multiselect';
import { SliderModule } from 'primeng/slider';
import { MenuItem } from 'primeng/api';
import {
  BODY_TYPES,
  BuyerPreferences,
  DEFAULT_PREFERENCES,
  FUEL_TYPES,
  PRIMARY_USES
} from '../../core/models/car.models';
import { CarApiService } from '../../core/services/car-api.service';
import { AppStateService } from '../../core/services/app-state.service';
import { StorageService } from '../../core/services/storage.service';
import { MessageService } from 'primeng/api';

@Component({
  selector: 'app-wizard',
  standalone: true,
  imports: [
    FormsModule,
    StepsModule,
    ButtonModule,
    InputNumberModule,
    SelectButtonModule,
    MultiSelectModule,
    SliderModule
  ],
  template: `
    <div class="container wizard">
      <h1 class="page-title">Car Finder Questionnaire</h1>
      <p class="page-subtitle">Tell us what you're looking for — step {{ activeStep() + 1 }} of 5</p>

      <p-steps [model]="steps" [activeIndex]="activeStep()" [readonly]="true" styleClass="wizard-steps" />

      <div class="step-content">
        @switch (activeStep()) {
          @case (0) {
            <h2>What's your budget?</h2>
            <div class="field">
              <label>Minimum Budget ($)</label>
              <p-inputNumber [(ngModel)]="prefs.minBudget" [min]="5000" [max]="prefs.maxBudget" mode="currency" currency="USD" />
            </div>
            <div class="field">
              <label>Maximum Budget ($)</label>
              <p-inputNumber [(ngModel)]="prefs.maxBudget" [min]="prefs.minBudget ?? 10000" [max]="150000" mode="currency" currency="USD" />
            </div>
          }
          @case (1) {
            <h2>What body type do you prefer?</h2>
            <p class="hint">Select one or more, or leave empty for any</p>
            <p-multiSelect [options]="bodyTypes" [(ngModel)]="prefs.bodyTypes" placeholder="Any body type" [showToggleAll]="false" styleClass="w-full" />
          }
          @case (2) {
            <h2>What fuel type?</h2>
            <p class="hint">Select one or more, or leave empty for any</p>
            <p-multiSelect [options]="fuelTypes" [(ngModel)]="prefs.fuelTypes" placeholder="Any fuel type" [showToggleAll]="false" styleClass="w-full" />
          }
          @case (3) {
            <h2>Seating & Safety</h2>
            <div class="field">
              <label>Minimum Seating: {{ prefs.minSeating }}</label>
              <p-slider [(ngModel)]="prefs.minSeating" [min]="2" [max]="7" [step]="1" />
            </div>
            <div class="field">
              <label>Minimum Safety Rating: {{ prefs.minSafetyRating }}/5</label>
              <p-slider [(ngModel)]="prefs.minSafetyRating" [min]="1" [max]="5" [step]="1" />
            </div>
            <div class="field">
              <label>Primary Use</label>
              <p-selectButton [options]="primaryUses" [(ngModel)]="prefs.primaryUse" optionLabel="label" optionValue="value" />
            </div>
          }
          @case (4) {
            <h2>What matters most to you?</h2>
            <p class="hint">Adjust sliders to set your priorities (0–10)</p>
            @for (key of priorityKeys; track key) {
              <div class="field">
                <label>{{ priorityLabels[key] }}: {{ prefs.priorities[key] }}</label>
                <p-slider [(ngModel)]="prefs.priorities[key]" [min]="0" [max]="10" [step]="1" />
              </div>
            }
          }
        }
      </div>

      <div class="nav-buttons">
        <p-button label="Back" icon="pi pi-arrow-left" [outlined]="true" [disabled]="activeStep() === 0" (onClick)="prev()" />
        @if (activeStep() < 4) {
          <p-button label="Next" icon="pi pi-arrow-right" iconPos="right" (onClick)="next()" />
        } @else {
          <p-button label="Get Recommendations" icon="pi pi-check" iconPos="right" [loading]="submitting()" (onClick)="submit()" />
        }
      </div>
    </div>
  `,
  styles: [`
    .wizard { padding: 2rem 0 4rem; max-width: 700px; }
    .step-content {
      background: white;
      border-radius: 12px;
      padding: 2rem;
      margin: 2rem 0;
      border: 1px solid var(--border);
    }
    .step-content h2 { margin: 0 0 1rem; font-size: 1.25rem; }
    .hint { color: var(--text-muted); margin: 0 0 1rem; font-size: 0.875rem; }
    .field { margin-bottom: 1.5rem; }
    .field label { display: block; margin-bottom: 0.5rem; font-weight: 500; }
    .nav-buttons { display: flex; justify-content: space-between; }
    :host ::ng-deep .w-full { width: 100%; }
  `]
})
export class WizardComponent implements OnInit {
  activeStep = signal(0);
  submitting = signal(false);
  prefs: BuyerPreferences = { ...DEFAULT_PREFERENCES, priorities: { ...DEFAULT_PREFERENCES.priorities } };

  bodyTypes = BODY_TYPES;
  fuelTypes = FUEL_TYPES;
  primaryUses = PRIMARY_USES.map(u => ({ label: u, value: u }));

  priorityKeys = ['budget', 'fuelEfficiency', 'safety', 'performance', 'space'] as const;
  priorityLabels: Record<string, string> = {
    budget: 'Budget Fit',
    fuelEfficiency: 'Fuel Efficiency',
    safety: 'Safety',
    performance: 'Performance',
    space: 'Space'
  };

  steps: MenuItem[] = [
    { label: 'Budget' },
    { label: 'Body Type' },
    { label: 'Fuel' },
    { label: 'Seating' },
    { label: 'Priorities' }
  ];

  constructor(
    private api: CarApiService,
    private state: AppStateService,
    private storage: StorageService,
    private router: Router,
    private messages: MessageService
  ) {}

  ngOnInit(): void {
    const saved = this.storage.getPreferences();
    if (saved) {
      this.prefs = { ...saved, priorities: { ...saved.priorities } };
    }
  }

  next(): void {
    if (this.activeStep() < 4) this.activeStep.update(s => s + 1);
  }

  prev(): void {
    if (this.activeStep() > 0) this.activeStep.update(s => s - 1);
  }

  submit(): void {
    this.submitting.set(true);
    this.state.setPreferences(this.prefs);
    this.storage.savePreferences(this.prefs);
    this.storage.addSearchHistory(this.prefs);

    this.api.getRecommendations(this.prefs).subscribe({
      next: (result) => {
        this.state.setResults(result.recommendations, result.relaxedFilters, result.message);
        this.submitting.set(false);
        this.router.navigate(['/results']);
      },
      error: () => {
        this.submitting.set(false);
        this.messages.add({ severity: 'error', summary: 'Error', detail: 'Failed to get recommendations. Is the API running?' });
      }
    });
  }
}
