import { Injectable, signal } from '@angular/core';
import {
  BuyerPreferences,
  CarRecommendation,
  DEFAULT_PREFERENCES
} from '../models/car.models';

@Injectable({ providedIn: 'root' })
export class AppStateService {
  readonly preferences = signal<BuyerPreferences>({ ...DEFAULT_PREFERENCES });
  readonly recommendations = signal<CarRecommendation[]>([]);
  readonly relaxedFilters = signal(false);
  readonly resultMessage = signal<string | undefined>(undefined);
  readonly loading = signal(false);

  setPreferences(prefs: BuyerPreferences): void {
    this.preferences.set({ ...prefs });
  }

  setResults(recs: CarRecommendation[], relaxed: boolean, message?: string): void {
    this.recommendations.set(recs);
    this.relaxedFilters.set(relaxed);
    this.resultMessage.set(message);
  }

  setLoading(loading: boolean): void {
    this.loading.set(loading);
  }
}
