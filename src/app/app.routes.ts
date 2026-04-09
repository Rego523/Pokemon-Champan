import { Routes } from '@angular/router';
import { BattleOrderPageComponent } from './pokemon/pages/battle-order-page/battle-order-page.component';
import { HigherOrLowerPageComponent } from './pokemon/pages/higher-or-lower-page/higher-or-lower-page.component';
import { PokemonDashboardPageComponent } from './pokemon/pages/pokemon-dashboard-page/pokemon-dashboard-page.component';
import { TypeChartPageComponent } from './pokemon/pages/type-chart-page/type-chart-page.component';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'pokemonchampan/pokedex' },
  { path: 'pokemon', pathMatch: 'full', redirectTo: 'pokemonchampan/pokedex' },
  {
    path: 'pokemonchampan',
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'pokedex' },
      { path: 'pokedex', component: PokemonDashboardPageComponent },
      { path: 'typechart', component: TypeChartPageComponent },
      { path: 'battleorder', component: BattleOrderPageComponent },
      { path: 'higherorlower', component: HigherOrLowerPageComponent },
    ],
  },
  { path: '**', redirectTo: 'pokemonchampan/pokedex' },
];

