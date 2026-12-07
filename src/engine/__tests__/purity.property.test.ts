// El motor es puro: no muta el estado que recibe. En vez de pedirlo en prosa, se prueba:
// partidas completas al azar (2/4/6 jugadores, con y sin flor) donde cada estado que entra
// al motor está congelado en profundidad. Los módulos ES corren en modo estricto, así que
// cualquier escritura sobre el estado recibido tira TypeError.
import { describe, expect, it } from 'vitest';
import {
  applyAction,
  createMatch,
  createRng,
  getActor,
  getLegalActions,
  getObservation,
  startNextHand,
} from '../index.js';
import type { MatchState } from '../index.js';

function deepFreeze<T>(value: T): T {
  if (value !== null && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.freeze(value);
    for (const key of Object.keys(value as object)) {
      deepFreeze((value as Record<string, unknown>)[key]);
    }
  }
  return value;
}

function playFrozen(playerCount: 2 | 4 | 6, flor: boolean, seed: number): number {
  const rng = createRng(seed * 7919 + playerCount);
  let state: MatchState = deepFreeze(createMatch({ rules: { playerCount, flor }, seed }));
  let steps = 0;
  while (state.phase !== 'MATCH_OVER' && steps < 20000) {
    if (state.phase === 'HAND_OVER') {
      state = deepFreeze(startNextHand(state).state);
      continue;
    }
    const actor = getActor(state);
    if (actor === null) throw new Error(`sin actor en ${state.phase}`);
    getObservation(state, actor);
    const legal = getLegalActions(state, actor);
    const action = legal[Math.floor(rng.next() * legal.length)];
    if (action === undefined) throw new Error('sin acciones legales');
    const result = applyAction(state, actor, action);
    if (!result.ok) throw new Error(result.error);
    state = deepFreeze(result.state);
    steps += 1;
  }
  return steps;
}

describe('pureza del motor (estado congelado en profundidad)', () => {
  for (const playerCount of [2, 4, 6] as const) {
    for (const flor of [false, true]) {
      it(`no muta el estado recibido: ${playerCount} jugadores, flor=${flor}`, () => {
        for (let seed = 1; seed <= 8; seed += 1) {
          expect(playFrozen(playerCount, flor, seed)).toBeGreaterThan(0);
        }
      });
    }
  }
});
