import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DEFAULT_BAR_HEIGHT, MIN_BOTTOM } from './constants';

/**
 * Space screens must leave at the bottom so content clears the floating bar.
 * Pass the same `barHeight` / `bottomInset` you gave the tab bar.
 */
export function useLiquidTabBarInset(
  options: { barHeight?: number; bottomInset?: number } = {}
) {
  const insets = useSafeAreaInsets();
  const bottom = options.bottomInset ?? Math.max(insets.bottom, MIN_BOTTOM);
  return bottom + (options.barHeight ?? DEFAULT_BAR_HEIGHT);
}
