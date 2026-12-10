import { Dimensions, Platform } from 'react-native';

import type { LiquidTabBarColors } from './types';

/**
 * Moderate scale, the same formula as `react-native-size-matters`' `ms()`:
 * sizes grow half as fast as the screen past a 350pt-wide guideline.
 */
const { width, height } = Dimensions.get('window');
const shortDimension = Math.min(width, height);
export const ms = (size: number, factor = 0.5) =>
  size + ((shortDimension / 350) * size - size) * factor;

export const DEFAULT_BAR_HEIGHT = ms(56);
export const DEFAULT_ICON_SIZE = ms(26);
export const DEFAULT_MAX_WIDTH = 480;
export const MIN_BOTTOM = ms(12);
/**
 * Android's gesture-navigation inset is only ~16dp with the handle drawn
 * inside it, so a bar sitting on the inset touches the handle. iOS's 34pt
 * inset already leaves room above the home indicator.
 */
const ANDROID_GAP = ms(10);

/** Space below the bar: the safe-area inset, plus a gap on Android. */
export function defaultBottomGap(safeAreaBottom: number) {
  const extra = Platform.OS === 'android' ? ANDROID_GAP : 0;
  return Math.max(safeAreaBottom + extra, MIN_BOTTOM);
}

export const ACTION_GAP = ms(10);
export const BAR_PADDING = ms(6);
export const HORIZONTAL_PADDING = ms(16);
/** How far the sliding lens spills past the bar, like the iOS 26 tab bar. */
export const LENS_OVERFLOW_X = ms(6);
export const LENS_OVERFLOW_Y = ms(10);
export const LENS_RADIUS = ms(32);
export const LENS_SIDE_GLOW = ms(12);
/**
 * Under-damped so the lens overshoots and wobbles like liquid; the raised
 * energy threshold ends it once the wobble is too small to see.
 */
export const LENS_SPRING = {
  damping: 20,
  stiffness: 170,
  mass: 0.8,
  energyThreshold: 1e-3,
};
/** Peak horizontal stretch mid-travel; the lens squashes vertically to keep its volume. */
export const LENS_MAX_STRETCH = 0.18;
/** Finger speed (px/s) at which a dragged lens is fully stretched. */
export const LENS_DRAG_SPEED = 2500;
export const LENS_SHOW_MS = 110;
export const LENS_FADE_MS = 120;
/** How much icons grow while the lens passes over them. */
export const LENS_MAGNIFY = 0.18;
export const DRAG_OFFSET = 6;

const shared = {
  badgeText: '#FFFFFF',
  shadow: '#000000',
  lensBorder: 'rgba(255, 255, 255, 0.95)',
  lensGlow: 'rgba(255, 255, 255, 0.3)',
  lensShadow: 'rgba(0, 0, 0, 0.3)',
};

export const LIGHT_COLORS: LiquidTabBarColors = {
  ...shared,
  active: '#FF5A36',
  inactive: '#5F5E5E',
  // See-through, so the page shows behind the bar even without glass.
  background: 'rgba(255, 255, 255, 0.95)',
  border: 'rgba(0, 0, 0, 0.08)',
  badge: '#FF5A36',
  badgeBorder: '#FFFFFF',
};

export const DARK_COLORS: LiquidTabBarColors = {
  ...shared,
  active: '#FF6B4A',
  inactive: '#C8C6C5',
  background: 'rgba(31, 33, 32, 0.95)',
  border: 'rgba(255, 255, 255, 0.12)',
  badge: '#FF6B4A',
  badgeBorder: '#1F2120',
};
