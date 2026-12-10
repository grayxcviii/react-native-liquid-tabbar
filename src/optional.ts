import type { ComponentType, ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import * as GestureHandler from 'react-native-gesture-handler';

import { liquidGlassModule } from './loadLiquidGlass';

/**
 * Liquid glass is used automatically when the app has
 * `@callstack/liquid-glass` installed and the system can draw it (iOS 26+).
 * Otherwise the bar draws its see-through fallback.
 */

interface LiquidGlassViewProps {
  effect?: 'clear' | 'regular' | 'none';
  colorScheme?: 'light' | 'dark' | 'system';
  interactive?: boolean;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}

interface LiquidGlassModule {
  isLiquidGlassSupported: boolean;
  LiquidGlassView: ComponentType<LiquidGlassViewProps>;
}

function isLiquidGlassModule(value: unknown): value is LiquidGlassModule {
  const candidate = value as Partial<LiquidGlassModule> | undefined;
  return (
    typeof candidate?.isLiquidGlassSupported === 'boolean' &&
    candidate.LiquidGlassView != null
  );
}

const glass = isLiquidGlassModule(liquidGlassModule)
  ? liquidGlassModule
  : undefined;

/** The glass view, only when it's installed and the system can draw it. */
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
