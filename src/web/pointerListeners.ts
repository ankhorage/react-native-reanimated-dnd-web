export interface PointerListeners<TEvent> {
  move: ((event: TEvent) => void) | null;
  up: ((event: TEvent) => void) | null;
}

interface PointerListenerTarget<TEvent> {
  addEventListener: (
    type: 'pointercancel' | 'pointermove' | 'pointerup',
    listener: (event: TEvent) => void,
  ) => void;
  removeEventListener: (
    type: 'pointercancel' | 'pointermove' | 'pointerup',
    listener: (event: TEvent) => void,
  ) => void;
}

export function attachPointerListeners<TEvent>(
  target: PointerListenerTarget<TEvent>,
  { move, up }: PointerListeners<TEvent>,
): void {
  if (move) {
    target.addEventListener('pointermove', move);
  }
  if (up) {
    target.addEventListener('pointerup', up);
    target.addEventListener('pointercancel', up);
  }
}

export function detachPointerListeners<TEvent>(
  target: PointerListenerTarget<TEvent>,
  { move, up }: PointerListeners<TEvent>,
): void {
  if (move) {
    target.removeEventListener('pointermove', move);
  }
  if (up) {
    target.removeEventListener('pointerup', up);
    target.removeEventListener('pointercancel', up);
  }
}
