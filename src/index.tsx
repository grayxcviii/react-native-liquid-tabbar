/**
 * Main entry, with liquid glass. Needs `@callstack/liquid-glass` and React
 * Native 0.80+. On 0.76–0.79, import from `react-native-liquid-tabbar/no-glass`.
 */
import * as LiquidGlass from '@callstack/liquid-glass';

import { registerLiquidGlass } from './optional';

registerLiquidGlass(LiquidGlass);

export * from './core';
