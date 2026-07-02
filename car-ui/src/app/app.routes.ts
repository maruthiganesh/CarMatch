import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', loadComponent: () => import('./features/landing/landing.component').then(m => m.LandingComponent) },
  { path: 'wizard', loadComponent: () => import('./features/wizard/wizard.component').then(m => m.WizardComponent) },
  { path: 'results', loadComponent: () => import('./features/results/results.component').then(m => m.ResultsComponent) },
  { path: 'cars/:id', loadComponent: () => import('./features/car-detail/car-detail.component').then(m => m.CarDetailComponent) },
  { path: 'browse', loadComponent: () => import('./features/browse/browse.component').then(m => m.BrowseComponent) },
  { path: 'compare', loadComponent: () => import('./features/compare/compare.component').then(m => m.CompareComponent) },
  { path: 'favorites', loadComponent: () => import('./features/favorites/favorites.component').then(m => m.FavoritesComponent) },
  { path: '**', redirectTo: '' }
];
