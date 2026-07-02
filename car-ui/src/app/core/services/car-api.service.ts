import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  BuyerPreferences,
  Car,
  CompareResult,
  RecommendationResult
} from '../models/car.models';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class CarApiService {
  private readonly baseUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  getCars(filters?: {
    bodyType?: string;
    fuelType?: string;
    maxPrice?: number;
    sortBy?: string;
  }): Observable<Car[]> {
    let params = new HttpParams();
    if (filters?.bodyType) params = params.set('bodyType', filters.bodyType);
    if (filters?.fuelType) params = params.set('fuelType', filters.fuelType);
    if (filters?.maxPrice) params = params.set('maxPrice', filters.maxPrice.toString());
    if (filters?.sortBy) params = params.set('sortBy', filters.sortBy);
    return this.http.get<Car[]>(`${this.baseUrl}/cars`, { params });
  }

  getCarById(id: number): Observable<Car> {
    return this.http.get<Car>(`${this.baseUrl}/cars/${id}`);
  }

  getRecommendations(preferences: BuyerPreferences): Observable<RecommendationResult> {
    return this.http.post<RecommendationResult>(`${this.baseUrl}/recommendations`, {
      minBudget: preferences.minBudget,
      maxBudget: preferences.maxBudget,
      bodyTypes: preferences.bodyTypes,
      fuelTypes: preferences.fuelTypes,
      minSeating: preferences.minSeating,
      minSafetyRating: preferences.minSafetyRating,
      primaryUse: preferences.primaryUse,
      priorities: {
        budget: preferences.priorities.budget,
        fuelEfficiency: preferences.priorities.fuelEfficiency,
        safety: preferences.priorities.safety,
        performance: preferences.priorities.performance,
        space: preferences.priorities.space
      }
    });
  }

  compareCars(ids: number[]): Observable<CompareResult> {
    return this.http.get<CompareResult>(`${this.baseUrl}/cars/compare`, {
      params: { ids: ids.join(',') }
    });
  }
}
