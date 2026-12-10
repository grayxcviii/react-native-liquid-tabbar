import type { ComponentType, ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import * as GestureHandler from 'react-native-gesture-handler';

/**
 * Liquid glass is registered by the main entry (`index.tsx`), which imports
 * `@callstack/liquid-glass`. The `no-glass` entry skips that import, so apps
 * on React Native 0.76–0.79 never have to install it.
 *
 * The package isn't loaded with a `require` in try/catch: older Metro (0.81,
 * shipped with React Native 0.76) drops a missing optional module from the
 * dependency map without renumbering it, so every later `require` in the
 * file loads the wrong module.
 */

interface LiquidGlassViewProps {
  effect?: 'clear' | 'regular' | 'none';
  colorScheme?: 'light' | 'dark' | 'system';
  interactive?: boolean;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}

export interface LiquidGlassModule {
  isLiquidGlassSupported: boolean;
  LiquidGlassView: ComponentType<LiquidGlassViewProps>;
}

let glass: LiquidGlassModule | undefined;

export function registerLiquidGlass(module: LiquidGlassModule) {
  glass = module;
}

/** The glass view, only when the system can draw it (iOS 26+). */
export function getLiquidGlass():
  ComponentType<LiquidGlassViewProps> | undefined {
  return glass?.isLiquidGlassSupported ? glass.LiquidGlassView : undefined;
}

/**
 * Gesture Handler 3 has the hook API (`usePanGesture`); 2.x only has the
 * `Gesture.Pan()` builder, which 3.x deprecates. Pick one once at load.
 */
export const hasGestureHooks =
  typeof (GestureHandler as { usePanGesture?: unknown }).usePanGesture ===
  'function';
