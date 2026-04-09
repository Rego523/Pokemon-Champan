import { CommonModule } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { I18nService } from '../../../core/i18n/i18n.service';
import { TranslationKey } from '../../../core/i18n/i18n.types';
import { Pokemon } from '../../models/pokemon.model';
import { PokemonDataService } from '../../services/pokemon-data.service';
import {
  buildPokemonArtUrl,
  buildPokemonFormIndexMap,
  getPokemonArtUrl,
  getPokemonDisplayName,
} from '../../utils/pokemon-display.util';

type BattleOrderStatKey =
  | 'hp'
  | 'attackPhysical'
  | 'attackSpecial'
  | 'defensePhysical'
  | 'defenseSpecial'
  | 'speed';

type BattleMode = BattleOrderStatKey | 'all';
type GuessDirection = 'higher' | 'lower';

interface BattleStatOption {
  key: BattleOrderStatKey;
  labelKey: TranslationKey;
}

interface BattleModeOption {
  key: BattleMode;
  labelKey: TranslationKey;
}

interface BattleOrderCandidate {
  id: string;
  pokemon: Pokemon;
  displayName: string;
  artUrl: string;
}

interface BattleHighScores {
  hp: number;
  attackPhysical: number;
  attackSpecial: number;
  defensePhysical: number;
  defenseSpecial: number;
  speed: number;
  all: number;
}

interface HighScoreEntry {
  mode: BattleMode;
  label: string;
  value: number;
}

const ART_FALLBACK_ICON_URL = 'assets/pokeball-emblem.png';
const HIGHSCORE_STORAGE_KEY = 'pokemonchampan-higher-lower-highscores-v1';

const BATTLE_STAT_OPTIONS: readonly BattleStatOption[] = [
  { key: 'hp', labelKey: 'col_hp' },
  { key: 'attackPhysical', labelKey: 'col_attack_physical' },
  { key: 'attackSpecial', labelKey: 'col_attack_special' },
  { key: 'defensePhysical', labelKey: 'col_defense_physical' },
  { key: 'defenseSpecial', labelKey: 'col_defense_special' },
  { key: 'speed', labelKey: 'col_speed' },
];

const BATTLE_MODE_OPTIONS: readonly BattleModeOption[] = [
  { key: 'hp', labelKey: 'col_hp' },
  { key: 'attackPhysical', labelKey: 'col_attack_physical' },
  { key: 'attackSpecial', labelKey: 'col_attack_special' },
  { key: 'defensePhysical', labelKey: 'col_defense_physical' },
  { key: 'defenseSpecial', labelKey: 'col_defense_special' },
  { key: 'speed', labelKey: 'col_speed' },
  { key: 'all', labelKey: 'battle_game_mode_all' },
];

const DEFAULT_HIGH_SCORES: BattleHighScores = {
  hp: 0,
  attackPhysical: 0,
  attackSpecial: 0,
  defensePhysical: 0,
  defenseSpecial: 0,
  speed: 0,
  all: 0,
};

@Component({
  selector: 'app-higher-or-lower-page',
  imports: [CommonModule],
  templateUrl: './higher-or-lower-page.component.html',
  styleUrl: './higher-or-lower-page.component.scss',
})
export class HigherOrLowerPageComponent {
  private readonly pokemonDataService = inject(PokemonDataService);
  private readonly i18nService = inject(I18nService);

  protected readonly t = this.i18nService.translate;
  protected readonly modeOptions = BATTLE_MODE_OPTIONS;

  protected readonly pokemons = toSignal(this.pokemonDataService.getPokemons(), {
    initialValue: [],
  });

  protected readonly selectedMode = signal<BattleMode>('speed');
  protected readonly currentRoundStat = signal<BattleOrderStatKey>('speed');
  protected readonly currentScore = signal(0);
  protected readonly gameActive = signal(false);
  protected readonly runFinalized = signal(true);
  protected readonly statusKey = signal<TranslationKey>('battle_game_status_ready');
  protected readonly highScores = signal<BattleHighScores>(this.loadHighScores());

  protected readonly leftCandidate = signal<BattleOrderCandidate | null>(null);
  protected readonly rightCandidate = signal<BattleOrderCandidate | null>(null);

  private readonly formIndexMap = computed(() => buildPokemonFormIndexMap(this.pokemons()));

  protected readonly catalog = computed<BattleOrderCandidate[]>(() => {
    const formMap = this.formIndexMap();

    return this.pokemons().map((pokemon, index) => ({
      id: `${index}-${pokemon.dexNumber}-${pokemon.nombre}`,
      pokemon,
      displayName: getPokemonDisplayName(pokemon),
      artUrl: getPokemonArtUrl(pokemon, formMap),
    }));
  });

  protected readonly currentHighScore = computed(() => this.highScores()[this.selectedMode()]);

  protected readonly currentStatLabel = computed(() =>
    this.getModeLabel(this.currentRoundStat()),
  );

  protected readonly leftStatValue = computed(() => {
    const left = this.leftCandidate();
    if (!left) {
      return 0;
    }

    return left.pokemon[this.currentRoundStat()];
  });

  protected readonly rightStatValue = computed(() => {
    const right = this.rightCandidate();
    if (!right) {
      return 0;
    }

    return right.pokemon[this.currentRoundStat()];
  });

  protected readonly highScoreEntries = computed<HighScoreEntry[]>(() =>
    this.modeOptions.map((option) => ({
      mode: option.key,
      label: this.getModeLabel(option.key),
      value: this.highScores()[option.key],
    })),
  );

  protected onModeChange(event: Event): void {
    const target = event.target as HTMLSelectElement | null;
    if (!target) {
      return;
    }

    const nextMode = target.value as BattleMode;
    if (nextMode === this.selectedMode()) {
      return;
    }

    this.finalizeRunIfNeeded();
    this.selectedMode.set(nextMode);
    this.currentScore.set(0);
    this.gameActive.set(false);
    this.runFinalized.set(true);
    this.statusKey.set('battle_game_status_ready');
  }

  protected startGame(): void {
    this.finalizeRunIfNeeded();

    const initialPair = this.getInitialPair();
    if (!initialPair) {
      this.statusKey.set('battle_game_not_enough');
      return;
    }

    this.currentRoundStat.set(this.resolveRoundStat(this.selectedMode()));
    this.currentScore.set(0);
    this.leftCandidate.set(initialPair.left);
    this.rightCandidate.set(initialPair.right);
    this.gameActive.set(true);
    this.runFinalized.set(false);
    this.statusKey.set('battle_game_status_ready');
  }

  protected guessHigher(): void {
    this.submitGuess('higher');
  }

  protected guessLower(): void {
    this.submitGuess('lower');
  }

  protected getModeLabel(mode: BattleMode): string {
    const option = this.modeOptions.find((item) => item.key === mode);
    if (!option) {
      return String(mode).toUpperCase();
    }

    return this.t(option.labelKey).replaceAll('_', ' ').toUpperCase();
  }

  protected getStatusMessage(): string {
    return this.t(this.statusKey());
  }

  protected handlePokemonArtError(event: Event): void {
    const image = event.target as HTMLImageElement | null;
    if (!image) {
      return;
    }

    const dexNumber = Number(image.dataset['dexNumber']);
    const fallbackStep = image.dataset['fallbackStep'] ?? '0';
    const baseArtUrl = Number.isFinite(dexNumber)
      ? buildPokemonArtUrl(dexNumber, 0)
      : ART_FALLBACK_ICON_URL;

    if (fallbackStep === '0' && image.src !== baseArtUrl) {
      image.dataset['fallbackStep'] = '1';
      image.src = baseArtUrl;
      return;
    }

    if (fallbackStep !== '2') {
      image.dataset['fallbackStep'] = '2';
      image.src = ART_FALLBACK_ICON_URL;
    }
  }

  private submitGuess(direction: GuessDirection): void {
    if (!this.gameActive()) {
      return;
    }

    const left = this.leftCandidate();
    const right = this.rightCandidate();
    if (!left || !right) {
      return;
    }

    const stat = this.currentRoundStat();
    const leftValue = left.pokemon[stat];
    const rightValue = right.pokemon[stat];
    const comparison = rightValue - leftValue;

    const isCorrect = comparison === 0 || (direction === 'higher' ? comparison > 0 : comparison < 0);

    if (!isCorrect) {
      this.gameActive.set(false);
      this.statusKey.set('battle_game_status_wrong');
      this.finalizeRunIfNeeded();
      return;
    }

    this.currentScore.update((score) => score + 1);
    this.statusKey.set('battle_game_status_correct');
    this.leftCandidate.set(right);
    this.currentRoundStat.set(this.resolveRoundStat(this.selectedMode()));

    const nextCandidate = this.pickRandomCandidate(new Set([right.id]));
    if (!nextCandidate) {
      this.gameActive.set(false);
      this.finalizeRunIfNeeded();
      return;
    }

    this.rightCandidate.set(nextCandidate);
  }

  private resolveRoundStat(mode: BattleMode): BattleOrderStatKey {
    if (mode !== 'all') {
      return mode;
    }

    const randomIndex = Math.floor(Math.random() * BATTLE_STAT_OPTIONS.length);
    return BATTLE_STAT_OPTIONS[randomIndex].key;
  }

  private getInitialPair(): { left: BattleOrderCandidate; right: BattleOrderCandidate } | null {
    const left = this.pickRandomCandidate(new Set());
    if (!left) {
      return null;
    }

    const right = this.pickRandomCandidate(new Set([left.id]));
    if (!right) {
      return null;
    }

    return { left, right };
  }

  private pickRandomCandidate(excludedIds: Set<string>): BattleOrderCandidate | null {
    const candidates = this.catalog().filter((candidate) => !excludedIds.has(candidate.id));
    if (candidates.length === 0) {
      return null;
    }

    const randomIndex = Math.floor(Math.random() * candidates.length);
    return candidates[randomIndex];
  }

  private finalizeRunIfNeeded(): void {
    if (this.runFinalized()) {
      return;
    }

    const mode = this.selectedMode();
    const score = this.currentScore();
    const currentBest = this.highScores()[mode];

    if (score > currentBest) {
      const next = {
        ...this.highScores(),
        [mode]: score,
      };
      this.highScores.set(next);
      this.persistHighScores(next);
    }

    this.runFinalized.set(true);
  }

  private loadHighScores(): BattleHighScores {
    if (typeof window === 'undefined') {
      return { ...DEFAULT_HIGH_SCORES };
    }

    const raw = window.localStorage.getItem(HIGHSCORE_STORAGE_KEY);
    if (!raw) {
      const defaults = { ...DEFAULT_HIGH_SCORES };
      this.persistHighScores(defaults);
      return defaults;
    }

    try {
      const parsed = JSON.parse(raw) as Partial<Record<BattleMode, unknown>>;
      return {
        hp: this.asSafeScore(parsed.hp),
        attackPhysical: this.asSafeScore(parsed.attackPhysical),
        attackSpecial: this.asSafeScore(parsed.attackSpecial),
        defensePhysical: this.asSafeScore(parsed.defensePhysical),
        defenseSpecial: this.asSafeScore(parsed.defenseSpecial),
        speed: this.asSafeScore(parsed.speed),
        all: this.asSafeScore(parsed.all),
      };
    } catch {
      const defaults = { ...DEFAULT_HIGH_SCORES };
      this.persistHighScores(defaults);
      return defaults;
    }
  }

  private persistHighScores(highScores: BattleHighScores): void {
    if (typeof window === 'undefined') {
      return;
    }

    window.localStorage.setItem(HIGHSCORE_STORAGE_KEY, JSON.stringify(highScores));
  }

  private asSafeScore(value: unknown): number {
    return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? Math.floor(value) : 0;
  }
}

