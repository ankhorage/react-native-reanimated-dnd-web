import type { LayoutRect } from './geometry';

interface BoundingRectLike {
  height: number;
  left: number;
  top: number;
  width: number;
}

interface ElementLike {
  getBoundingClientRect: () => BoundingRectLike;
}

type MeasureCallback = (
  x: number,
  y: number,
  width: number,
  height: number,
  pageX: number,
  pageY: number,
) => void;

interface MeasurableLike {
  measure: (callback: MeasureCallback) => void;
}

interface WindowLike {
  scrollX?: number;
  scrollY?: number;
  addEventListener: (
    type: 'pointercancel' | 'pointermove' | 'pointerup',
    listener: (event: PointerEvent) => void,
  ) => void;
  removeEventListener: (
    type: 'pointercancel' | 'pointermove' | 'pointerup',
    listener: (event: PointerEvent) => void,
  ) => void;
}

interface RefLike {
  current: unknown;
}

function isElementLike(value: unknown): value is ElementLike {
  return (
    typeof value === 'object' &&
    value !== null &&
    'getBoundingClientRect' in value &&
    typeof value.getBoundingClientRect === 'function'
  );
}

function isMeasurableLike(value: unknown): value is MeasurableLike {
  return (
    typeof value === 'object' &&
    value !== null &&
    'measure' in value &&
    typeof value.measure === 'function'
  );
}

function isWindowLike(value: unknown): value is WindowLike {
  return (
    typeof value === 'object' &&
    value !== null &&
    'addEventListener' in value &&
    typeof value.addEventListener === 'function' &&
    'removeEventListener' in value &&
    typeof value.removeEventListener === 'function'
  );
}

export function getWebWindow(): null | WindowLike {
  const webWindow: unknown = globalThis;
  if (!isWindowLike(webWindow)) {
    return null;
  }

  return webWindow;
}

export function measureNode(node: unknown): LayoutRect | null {
  if (isElementLike(node)) {
    const rect = node.getBoundingClientRect();
    const webWindow = getWebWindow();
    return {
      x: rect.left + (webWindow?.scrollX ?? 0),
      y: rect.top + (webWindow?.scrollY ?? 0),
      width: rect.width,
      height: rect.height,
    };
  }

  if (isMeasurableLike(node)) {
    let measured: LayoutRect | null = null;
    node.measure((_x, _y, width, height, pageX, pageY) => {
      if (width > 0 && height > 0) {
        measured = {
          x: pageX,
          y: pageY,
          width,
          height,
        };
      }
    });
    return measured;
  }

  return null;
}

export function measureRef(ref: null | RefLike | undefined): LayoutRect | null {
  if (!ref) {
    return null;
  }

  return measureNode(ref.current);
}
