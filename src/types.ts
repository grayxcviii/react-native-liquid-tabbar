import type { ReactNode } from 'react';
import type { StyleProp, TextStyle, ViewStyle } from 'react-native';

export interface LiquidTabBarIconProps {
  focused: boolean;
  color: string;
  size: number;
}

/** A ready element, or a render function that receives the tab's state. */
export type LiquidTabBarIcon =
  ReactNode | ((props: LiquidTabBarIconProps) => ReactNode);

export interface LiquidTabBarItem {
  /** Stable, unique key for the item. */
  key: string;
  icon: LiquidTabBarIcon;
  label?: string;
  /** Runs on every tap (and when a drag releases on this item), focused or not. */
  onPress?: () => void;
  onLongPress?: () => void;
  /** `true` shows a dot; a number or string shows a pill with that text. */
  badge?: boolean | number | string;
  accessibilityLabel?: string;
  testID?: string;
}

export interface LiquidTabBarActionButtonIconProps {
  color: string;
  size: number;
}

/** The round button that floats beside the bar (the "+" button). */
export interface LiquidTabBarActionButton {
  /** Defaults to a "+" glyph. */
  icon?: ReactNode | ((props: LiquidTabBarActionButtonIconProps) => ReactNode);
  onPress: () => void;
  onLongPress?: () => void;
  /** Which side of the bar the button sits on. Defaults to `'right'`. */
  position?: 'left' | 'right';
  accessibilityLabel?: string;
  testID?: string;
  style?: StyleProp<ViewStyle>;
}

export interface LiquidTabBarColors {
  /** Icon and label of the focused tab, and the action button icon. */
  active: string;
  /** Icon of unfocused tabs. */
  inactive: string;
  /**
   * Bar and action button fill where liquid glass is unavailable (Android,
   * iOS before 26, or no `@callstack/liquid-glass`). See-through by default.
   */
  background: string;
  /**
   * Outline of the fallback bar and action button, so they keep their shape
   * over content of the same color. Not drawn on liquid glass.
   */
  border: string;
  badge: string;
  badgeText: string;
  /** Ring around the badge, so it reads on top of the icon. */
  badgeBorder: string;
  shadow: string;
  lensBorder: string;
  lensGlow: string;
  lensShadow: string;
}

export type LiquidTabBarLabelMode = 'focused' | 'always' | 'never';

export interface LiquidTabBarProps {
  items: LiquidTabBarItem[];
  /** Controlled focused index. Leave unset to let the bar track it itself. */
  activeIndex?: number;
  /** Initial focused index when uncontrolled. Defaults to 0. */
  defaultIndex?: number;
  /** Called when the focused index changes through a tap or a drag. */
  onIndexChange?: (index: number, item: LiquidTabBarItem) => void;
  /** Optional round button beside the bar. Omit it to hide the button. */
  actionButton?: LiquidTabBarActionButton;
  /** When labels show under icons. Defaults to `'focused'`. */
  showLabels?: LiquidTabBarLabelMode;
  /** Let the user drag the lens across tabs. Defaults to `true`. */
  draggable?: boolean;
  /** Defaults to the system color scheme. */
  colorScheme?: 'light' | 'dark';
  colors?: Partial<LiquidTabBarColors>;
  /** Height of the bar; the action button matches it. Defaults to 56. */
  barHeight?: number;
  /** Defaults to 26. */
  iconSize?: number;
  /** Widest the bar and action button may grow together. Defaults to 600. */
  maxWidth?: number;
  /** Space below the bar. Defaults to the safe-area inset, at least 12. */
  bottomInset?: number;
  /** Outer container (positioned absolutely at the bottom by default). */
  style?: StyleProp<ViewStyle>;
  barStyle?: StyleProp<ViewStyle>;
  labelStyle?: StyleProp<TextStyle>;
  /**
   * Drawn behind the bar and the action button where liquid glass is
   * unavailable, clipped to their shape. Pass a blur view for frosted glass,
   * e.g. `<BlurView style={StyleSheet.absoluteFill} />`. Replaces the
   * `colors.background` fill.
   */
  fallbackBackground?: ReactNode;
}
