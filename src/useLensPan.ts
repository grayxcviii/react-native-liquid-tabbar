import { useMemo, type DependencyList } from 'react';
import * as GestureHandler from 'react-native-gesture-handler';

import { hasGestureHooks } from './optional';

export interface LensPanConfig {
  enabled: boolean;
  activeOffsetX: [number, number];
  /** Worklets: they run on the UI thread. */
  onActivate: () => void;
  onUpdate: (event: { x: number; velocityX: number }) => void;
  onDeactivate: () => void;
}

type PanHook = (config: LensPanConfig) => unknown;

function useHookPan(config: LensPanConfig, _deps: DependencyList) {
  // Gesture Handler 3 tracks config changes itself.
  return (
    GestureHandler as unknown as { usePanGesture: PanHook }
  ).usePanGesture(config);
}

function useBuilderPan(config: LensPanConfig, deps: DependencyList) {
  // Gesture Handler 2: the same callbacks on the builder API, rebuilt only
  // when what they read changes.
  return useMemo(
    () =>
      GestureHandler.Gesture.Pan()
        .enabled(config.enabled)
        .activeOffsetX(config.activeOffsetX)
        .onStart(config.onActivate)
        .onUpdate(config.onUpdate)
        .onEnd(config.onDeactivate),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    deps
  );
}

/**
 * The lens drag gesture for whichever Gesture Handler the app has. The choice
 * is fixed when the module loads, so the hook order never changes.
 */
export const useLensPan = (hasGestureHooks ? useHookPan : useBuilderPan) as (
  config: LensPanConfig,
  deps: DependencyList
) => LensGesture;

/**
 * Gesture Handler 2's builder object or 3's hook gesture. `GestureDetector`
 * takes either, but types them as separate overloads, so this is left
 * assignable to both.
 */
type LensGesture = never;
