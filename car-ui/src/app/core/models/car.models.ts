export interface PriorityWeights {
  budget: number;
  fuelEfficiency: number;
  safety: number;
  performance: number;
  space: number;
}

export interface BuyerPreferences {
  minBudget?: number;
  maxBudget: number;
  bodyTypes: string[];
  fuelTypes: string[];
  minSeating: number;
  minSafetyRating: number;
  primaryUse: string;
  priorities: PriorityWeights;
}

export interface CarSpec {
  engine: string;
  horsepower: number;
  bootSpace: number;
  features: string;
}

export interface Car {
  id: number;
  make: string;
  model: string;
  variant: string;
  year: number;
  price: number;
  bodyType: string;
  fuelType: string;
  transmission: string;
  mileage: number;
  safetyRating: number;
  seatingCapacity: number;
  imageUrl: string;
  spec?: CarSpec;
}

export interface SubScores {
  budget: number;
  fuelEfficiency: number;
  safety: number;
  performance: number;
  space: number;
}

export interface CarRecommendation {
  car: Car;
  matchPercent: number;
  matchReasons: string[];
  subScores: SubScores;
}

export interface RecommendationResult {
  recommendations: CarRecommendation[];
  relaxedFilters: boolean;
  message?: string;
}

export interface CompareRow {
  label: string;
  values: string[];
  bestIndex?: string;
}

export interface CompareResult {
  cars: Car[];
  rows: CompareRow[];
}

export interface SearchHistoryEntry {
  id: string;
  timestamp: string;
  preferences: BuyerPreferences;
  label: string;
}

export const BODY_TYPES = ['Sedan', 'SUV', 'Hatchback', 'Coupe', 'Truck'];
export const FUEL_TYPES = ['Petrol', 'Diesel', 'Hybrid', 'EV'];
export const PRIMARY_USES = ['City', 'Highway', 'Mixed'];

export const DEFAULT_PREFERENCES: BuyerPreferences = {
  maxBudget: 50000,
  minBudget: 15000,
  bodyTypes: [],
  fuelTypes: [],
  minSeating: 5,
  minSafetyRating: 4,
  primaryUse: 'Mixed',
  priorities: {
    budget: 7,
    fuelEfficiency: 5,
    safety: 8,
    performance: 5,
    space: 6
  }
};
