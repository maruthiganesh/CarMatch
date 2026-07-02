import { Injectable } from '@angular/core';
import {
  BuyerPreferences,
  Car,
  SearchHistoryEntry
} from '../models/car.models';

@Injectable({ providedIn: 'root' })
export class StorageService {
  private readonly favoritesKey = 'carmatch_favorites';
  private readonly historyKey = 'carmatch_history';
  private readonly preferencesKey = 'carmatch_preferences';
  private readonly compareKey = 'carmatch_compare';

  getFavorites(): Car[] {
    return this.read<Car[]>(this.favoritesKey) ?? [];
  }

  toggleFavorite(car: Car): boolean {
    const favorites = this.getFavorites();
    const index = favorites.findIndex(f => f.id === car.id);
    if (index >= 0) {
      favorites.splice(index, 1);
      this.write(this.favoritesKey, favorites);
      return false;
    }
    if (favorites.length >= 5) return false;
    favorites.push(car);
    this.write(this.favoritesKey, favorites);
    return true;
  }

  isFavorite(carId: number): boolean {
    return this.getFavorites().some(f => f.id === carId);
  }

  removeFavorite(carId: number): void {
    const favorites = this.getFavorites().filter(f => f.id !== carId);
    this.write(this.favoritesKey, favorites);
  }

  savePreferences(prefs: BuyerPreferences): void {
    this.write(this.preferencesKey, prefs);
  }

  getPreferences(): BuyerPreferences | null {
    return this.read<BuyerPreferences>(this.preferencesKey);
  }

  addSearchHistory(prefs: BuyerPreferences): void {
    const history = this.getSearchHistory();
    const entry: SearchHistoryEntry = {
      id: crypto.randomUUID(),
      timestamp: new Date().toISOString(),
      preferences: prefs,
      label: `$${prefs.maxBudget.toLocaleString()} · ${prefs.primaryUse} · ${prefs.bodyTypes.length ? prefs.bodyTypes.join(', ') : 'Any body'}`
    };
    history.unshift(entry);
    this.write(this.historyKey, history.slice(0, 5));
  }

  getSearchHistory(): SearchHistoryEntry[] {
    return this.read<SearchHistoryEntry[]>(this.historyKey) ?? [];
  }

  removeHistoryEntry(id: string): void {
    const history = this.getSearchHistory().filter(h => h.id !== id);
    this.write(this.historyKey, history);
  }

  getCompareSelection(): number[] {
    return this.read<number[]>(this.compareKey) ?? [];
  }

  toggleCompare(carId: number): number[] {
    let ids = this.getCompareSelection();
    if (ids.includes(carId)) {
      ids = ids.filter(id => id !== carId);
    } else if (ids.length < 3) {
      ids = [...ids, carId];
    }
    this.write(this.compareKey, ids);
    return ids;
  }

  clearCompare(): void {
    this.write(this.compareKey, []);
  }

  private read<T>(key: string): T | null {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  private write(key: string, value: unknown): void {
    localStorage.setItem(key, JSON.stringify(value));
  }
}
