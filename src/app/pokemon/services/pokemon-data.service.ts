import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { POKEMON_MOCK_DATA } from '../data/pokemon.mock';
import { Pokemon } from '../models/pokemon.model';

@Injectable({
  providedIn: 'root',
})
export class PokemonDataService {
  getPokemons(): Observable<readonly Pokemon[]> {
    return of(POKEMON_MOCK_DATA);
  }
}
