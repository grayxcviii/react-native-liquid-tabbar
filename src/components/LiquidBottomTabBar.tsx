import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';

import type { LiquidTabBarItem, LiquidTabBarProps } from '../types';
import { LiquidTabBar } from './LiquidTabBar';

export type LiquidBottomTabBarProps = BottomTabBarProps &
  Omit<
    LiquidTabBarProps,
    'items' | 'activeIndex' | 'defaultIndex' | 'onIndexChange'
  >;

/**
 * Drop-in `tabBar` for `@react-navigation/bottom-tabs`. Reads each screen's
 * `tabBarIcon`, `tabBarLabel` / `title`, `tabBarBadge`,
 * `tabBarAccessibilityLabel` and `tabBarButtonTestID`.
 */
export function LiquidBottomTabBar({
  state,
  descriptors,
  navigation,
  insets: _insets,
  ...rest
}: LiquidBottomTabBarProps) {
  const items: LiquidTabBarItem[] = state.routes.map((route, index) => {
    const options = descriptors[route.key]?.options ?? {};
    const { tabBarIcon, tabBarLabel } = options;
    return {
      key: route.key,
      label:
        typeof tabBarLabel === 'string'
          ? tabBarLabel
          : (options.title ?? route.name),
      icon: tabBarIcon ? (props) => tabBarIcon(props) : null,
      badge: options.tabBarBadge,
      accessibilityLabel: options.tabBarAccessibilityLabel,
      testID: options.tabBarButtonTestID,
      onPress: () => {
        const event = navigation.emit({
          type: 'tabPress',
          target: route.key,
          canPreventDefault: true,
        });
        if (state.index !== index && !event.defaultPrevented) {
          navigation.navigate(route.name, route.params);
        }
      },
      onLongPress: () =>
        navigation.emit({ type: 'tabLongPress', target: route.key }),
    };
  });

  return <LiquidTabBar {...rest} items={items} activeIndex={state.index} />;
}
