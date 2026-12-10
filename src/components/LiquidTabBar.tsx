import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  useColorScheme,
  View,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import { GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  cancelAnimation,
  interpolate,
  type SharedValue,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  runOnJS,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  ACTION_GAP,
  BAR_PADDING,
  DARK_COLORS,
  DEFAULT_BAR_HEIGHT,
  DEFAULT_ICON_SIZE,
  DEFAULT_MAX_WIDTH,
  DRAG_OFFSET,
  HORIZONTAL_PADDING,
  LENS_DRAG_SPEED,
  LENS_FADE_MS,
  LENS_MAGNIFY,
  LENS_MAX_STRETCH,
  LENS_OVERFLOW_X,
  LENS_OVERFLOW_Y,
  LENS_RADIUS,
  LENS_SHOW_MS,
  LENS_SIDE_GLOW,
  LENS_SPRING,
  LIGHT_COLORS,
  MIN_BOTTOM,
  ms,
} from '../constants';
import type {
  LiquidTabBarActionButton,
  LiquidTabBarColors,
  LiquidTabBarItem,
  LiquidTabBarLabelMode,
  LiquidTabBarProps,
} from '../types';
import { getLiquidGlass } from '../optional';
import { isOpaqueColor } from '../isOpaqueColor';
import { useLensPan } from '../useLensPan';

type Styles = ReturnType<typeof createStyles>;

export function LiquidTabBar({
  items,
  activeIndex,
  defaultIndex = 0,
  onIndexChange,
  actionButton,
  showLabels = 'focused',
  draggable = true,
  colorScheme,
  colors: colorOverrides,
  barHeight = DEFAULT_BAR_HEIGHT,
  iconSize = DEFAULT_ICON_SIZE,
  maxWidth = DEFAULT_MAX_WIDTH,
  bottomInset,
  style,
  barStyle,
  labelStyle,
  fallbackBackground,
}: LiquidTabBarProps) {
  const systemScheme = useColorScheme();
  const scheme = colorScheme ?? (systemScheme === 'dark' ? 'dark' : 'light');
  const colors = useMemo<LiquidTabBarColors>(
    () => ({
      ...(scheme === 'dark' ? DARK_COLORS : LIGHT_COLORS),
      ...colorOverrides,
    }),
    [scheme, colorOverrides]
  );
  const actionSize = actionButton ? barHeight : 0;
  // Android draws `elevation` through a see-through fill as a grey smear, so
  // the fallback only casts a shadow there when its fill is solid.
  const solidFallback = !fallbackBackground && isOpaqueColor(colors.background);
  const styles = useMemo(
    () => createStyles(colors, barHeight, maxWidth, actionSize, solidFallback),
    [colors, barHeight, maxWidth, actionSize, solidFallback]
  );
  const insets = useSafeAreaInsets();
  const tabCount = items.length;
  const Glass = getLiquidGlass();
  /**
   * Real glass breaks under an animated opacity, so it hides by shrinking
   * away; the hand-drawn fallback can shrink a little and fade instead.
   */
  const glassLens = !!Glass;
  const hiddenScale = glassLens ? 0 : 0.82;

  const [internalIndex, setInternalIndex] = useState(defaultIndex);
  const index = activeIndex ?? internalIndex;

  const tabWidth = useSharedValue(0);
  /** Lens position measured in tabs, so it can sit between two of them. */
  const lensX = useSharedValue(index);
  const lensFrom = useSharedValue(index);
  const lensTarget = useSharedValue(index);
  const lensShown = useSharedValue(0);
  const dragging = useSharedValue(false);
  const dragSpeed = useSharedValue(0);
  const previousIndex = useRef(index);

  const select = (next: number) => {
    const item = items[next];
    if (!item) {
      return;
    }
    item.onPress?.();
    if (next !== index) {
      if (activeIndex === undefined) {
        setInternalIndex(next);
      }
      onIndexChange?.(next, item);
    }
  };
  const selectRef = useRef(select);
  selectRef.current = select;
  const selectDragged = useCallback(
    (next: number) => selectRef.current(next),
    []
  );

  useEffect(() => {
    if (previousIndex.current === index) {
      return;
    }
    previousIndex.current = index;
    if (lensTarget.value === index) {
      return; // A drag already sent the lens here.
    }
    lensFrom.value = lensX.value;
    lensTarget.value = index;
    lensShown.value = withTiming(1, { duration: LENS_SHOW_MS });
    lensX.value = withSpring(index, LENS_SPRING, (finished) => {
      'worklet';
      if (finished && !dragging.value) {
        lensShown.value = withTiming(0, { duration: LENS_FADE_MS });
      }
    });
  }, [index, lensX, lensFrom, lensTarget, lensShown, dragging]);

  const pan = useLensPan(
    {
      enabled: draggable && tabCount > 1,
      activeOffsetX: [-DRAG_OFFSET, DRAG_OFFSET],
      onActivate: () => {
        'worklet';
        dragging.value = true;
        cancelAnimation(lensX);
        lensShown.value = withTiming(1, { duration: LENS_SHOW_MS });
      },
      onUpdate: (event) => {
        'worklet';
        if (!tabWidth.value) {
          return;
        }
        const position = (event.x - BAR_PADDING) / tabWidth.value - 0.5;
        lensX.value = Math.min(Math.max(position, 0), tabCount - 1);
        dragSpeed.value = Math.min(
          Math.abs(event.velocityX) / LENS_DRAG_SPEED,
          1
        );
      },
      onDeactivate: () => {
        'worklet';
        dragging.value = false;
        dragSpeed.value = 0;
        const target = Math.round(lensX.value);
        lensFrom.value = lensX.value;
        lensTarget.value = target;
        lensX.value = withSpring(target, LENS_SPRING, (finished) => {
          if (finished && !dragging.value) {
            lensShown.value = withTiming(0, { duration: LENS_FADE_MS });
          }
        });
        runOnJS(selectDragged)(target);
      },
    },
    [draggable, tabCount, selectDragged]
  );

  const lensStyle = useAnimatedStyle(() => {
    let stretch: number;
    if (dragging.value) {
      stretch = dragSpeed.value;
    } else {
      // Bell curve over the trip: flat at both ends, longest mid-way, and
      // negative (squashed) while the spring overshoots the target.
      const travel = Math.abs(lensTarget.value - lensFrom.value);
      const progress = travel
        ? Math.abs(lensX.value - lensFrom.value) / travel
        : 1;
      stretch = Math.max(
        4 * progress * (1 - progress) * Math.min(travel, 1),
        -0.4
      );
    }
    stretch *= LENS_MAX_STRETCH;
    const scale = interpolate(lensShown.value, [0, 1], [hiddenScale, 1]);
    return {
      opacity: glassLens ? 1 : lensShown.value,
      width: tabWidth.value + LENS_OVERFLOW_X * 2,
      transform: [
        { translateX: lensX.value * tabWidth.value },
        { scaleX: (1 + stretch) * scale },
        { scaleY: (1 - stretch * 0.5) * scale },
      ],
    };
  });

  const glassScheme = scheme;
  const action = actionButton ? (
    <ActionButton
      button={actionButton}
      colors={colors}
      iconSize={iconSize}
      glassScheme={glassScheme}
      styles={styles}
      fallbackBackground={fallbackBackground}
    />
  ) : null;
  const actionOnLeft = actionButton?.position === 'left';

  return (
    <View
      pointerEvents="box-none"
      style={[
        styles.container,
        {
          paddingBottom: bottomInset ?? Math.max(insets.bottom, MIN_BOTTOM),
        },
        style,
      ]}
    >
      {actionOnLeft ? action : null}
      <GestureDetector gesture={pan}>
        <View
          style={styles.barWrap}
          onLayout={(event) => {
            tabWidth.value = tabCount
              ? (event.nativeEvent.layout.width - BAR_PADDING * 2) / tabCount
              : 0;
          }}
        >
          {/* Regular glass, as the system tab bar: it blurs what scrolls
              under it. Clear glass refracts busy content into smears. */}
          <Surface
            effect="regular"
            glassScheme={glassScheme}
            style={[styles.bar, barStyle]}
            styles={styles}
            fallbackBackground={fallbackBackground}
          />
          <Animated.View pointerEvents="none" style={[styles.lens, lensStyle]}>
            {Glass ? (
              <Glass
                effect="clear"
                colorScheme={glassScheme}
                style={styles.lensGlass}
              />
            ) : null}
            {/* Rim and frosted side edges drawn over the glass. */}
            <View style={styles.lensBody} />
          </Animated.View>
          {/* Tabs render above the lens so its rims never cover them. */}
          <View style={styles.tabs}>
            {items.map((item, i) => (
              <TabButton
                key={item.key}
                item={item}
                index={i}
                focused={index === i}
                showLabels={showLabels}
                colors={colors}
                iconSize={iconSize}
                lensX={lensX}
                lensShown={lensShown}
                styles={styles}
                labelStyle={labelStyle}
                onPress={() => select(i)}
              />
            ))}
          </View>
        </View>
      </GestureDetector>
      {actionOnLeft ? null : action}
    </View>
  );
}

interface SurfaceProps {
  effect: 'regular' | 'clear';
  glassScheme: 'light' | 'dark';
  interactive?: boolean;
  style: StyleProp<ViewStyle>;
  styles: Styles;
  fallbackBackground?: ReactNode;
  children?: ReactNode;
}

/**
 * Liquid glass where the system has it. Elsewhere a see-through fill, with
 * the app's own `fallbackBackground` (a blur view, say) clipped inside it.
 */
function Surface({
  effect,
  glassScheme,
  interactive,
  style,
  styles,
  fallbackBackground,
  children,
}: SurfaceProps) {
  const Glass = getLiquidGlass();
  if (Glass) {
    return (
      <Glass
        interactive={interactive}
        effect={effect}
        colorScheme={glassScheme}
        style={style}
      >
        {children}
      </Glass>
    );
  }
  return (
    <View
      style={[
        style,
        fallbackBackground ? styles.fallbackClear : styles.fallbackFill,
      ]}
    >
      {fallbackBackground ? (
        // Clipped in its own layer so the outer view keeps its shadow.
        <View pointerEvents="none" style={styles.fallbackClip}>
          {fallbackBackground}
        </View>
      ) : null}
      {children}
    </View>
  );
}

interface ActionButtonProps {
  button: LiquidTabBarActionButton;
  colors: LiquidTabBarColors;
  iconSize: number;
  glassScheme: 'light' | 'dark';
  styles: Styles;
  fallbackBackground?: ReactNode;
}

function ActionButton({
  button,
  colors,
  iconSize,
  glassScheme,
  styles,
  fallbackBackground,
}: ActionButtonProps) {
  const { icon } = button;
  let content: ReactNode;
  if (typeof icon === 'function') {
    content = icon({ color: colors.active, size: iconSize });
  } else if (icon !== undefined) {
    content = icon;
  } else {
    content = <PlusGlyph color={colors.active} size={iconSize} />;
  }

  return (
    <Surface
      interactive
      effect="regular"
      glassScheme={glassScheme}
      style={[styles.actionButton, button.style]}
      styles={styles}
      fallbackBackground={fallbackBackground}
    >
      <Pressable
        onPress={button.onPress}
        onLongPress={button.onLongPress}
        style={styles.actionPressable}
        accessibilityRole="button"
        accessibilityLabel={button.accessibilityLabel}
        testID={button.testID}
      >
        {content}
      </Pressable>
    </Surface>
  );
}

/**
 * A "+" drawn with views to the proportions of Phosphor's bold Plus (24/256
 * stroke, arms from 40 to 216, round caps), so the library needs no icon set.
 */
function PlusGlyph({ color, size }: { color: string; size: number }) {
  const thickness = (size * 24) / 256;
  const arm = (size * (176 + 24)) / 256;
  const stroke = { borderRadius: thickness / 2, backgroundColor: color };
  return (
    <View
      style={[plusStyles.glyph, { width: size, height: size }]}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <View style={[stroke, { width: arm, height: thickness }]} />
      <View
        style={[plusStyles.vertical, stroke, { width: thickness, height: arm }]}
      />
    </View>
  );
}

interface TabButtonProps {
  item: LiquidTabBarItem;
  index: number;
  focused: boolean;
  showLabels: LiquidTabBarLabelMode;
  colors: LiquidTabBarColors;
  iconSize: number;
  lensX: SharedValue<number>;
  lensShown: SharedValue<number>;
  styles: Styles;
  labelStyle?: StyleProp<TextStyle>;
  onPress: () => void;
}

function TabButton({
  item,
  index,
  focused,
  showLabels,
  colors,
  iconSize,
  lensX,
  lensShown,
  styles,
  labelStyle,
  onPress,
}: TabButtonProps) {
  const color = focused ? colors.active : colors.inactive;
  const { icon, label, badge } = item;
  const showLabel =
    !!label &&
    (showLabels === 'always' || (showLabels === 'focused' && focused));

  const magnifyStyle = useAnimatedStyle(() => {
    const under = Math.max(0, 1 - Math.abs(lensX.value - index));
    return {
      transform: [{ scale: 1 + LENS_MAGNIFY * under * lensShown.value }],
    };
  });

  const badgeText =
    typeof badge === 'number' || typeof badge === 'string'
      ? String(badge)
      : null;

  return (
    <Pressable
      onPress={onPress}
      onLongPress={item.onLongPress}
      style={styles.tab}
      accessibilityRole="tab"
      accessibilityState={{ selected: focused }}
      accessibilityLabel={item.accessibilityLabel ?? label}
      testID={item.testID}
    >
      <Animated.View style={[styles.tabInner, magnifyStyle]}>
        <View>
          {typeof icon === 'function'
            ? icon({ focused, color, size: iconSize })
            : icon}
          {badge === true ? <View style={styles.badgeDot} /> : null}
          {badgeText !== null ? (
            <View style={styles.badgePill}>
              <Text style={styles.badgeText} numberOfLines={1}>
                {badgeText}
              </Text>
            </View>
          ) : null}
        </View>
        {showLabel ? (
          <Text
            style={[styles.tabLabel, { color }, labelStyle]}
            numberOfLines={1}
          >
            {label}
          </Text>
        ) : null}
      </Animated.View>
    </Pressable>
  );
}

function createStyles(
  colors: LiquidTabBarColors,
  barHeight: number,
  maxWidth: number,
  actionSize: number,
  solidFallback: boolean
) {
  // The bar and the action button float alike over the page, glass or not.
  const floating = {
    shadowColor: colors.shadow,
    shadowOpacity: 0.12,
    shadowRadius: ms(14),
    shadowOffset: { width: 0, height: ms(6) },
  };
  const innerHeight = barHeight - ms(12);
  return StyleSheet.create({
    container: {
      position: 'absolute',
      left: 0,
      right: 0,
      bottom: 0,
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      gap: ACTION_GAP,
      paddingHorizontal: HORIZONTAL_PADDING,
    },
    barWrap: {
      flex: 1,
      maxWidth: maxWidth - (actionSize ? actionSize + ACTION_GAP : 0),
      height: barHeight,
    },
    bar: {
      ...StyleSheet.absoluteFill,
      borderRadius: barHeight / 2,
      ...floating,
    },
    fallbackFill: {
      backgroundColor: colors.background,
      borderWidth: 1,
      borderColor: colors.border,
      elevation: solidFallback ? 6 : 0,
    },
    fallbackClear: {
      backgroundColor: 'transparent',
      borderWidth: 1,
      borderColor: colors.border,
      elevation: 0,
    },
    fallbackClip: {
      position: 'absolute',
      top: 0,
      right: 0,
      bottom: 0,
      left: 0,
      // Clamps to a pill on the bar and a circle on the action button.
      borderRadius: 999,
      overflow: 'hidden',
    },
    tabs: {
      ...StyleSheet.absoluteFill,
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: BAR_PADDING,
    },
    lens: {
      position: 'absolute',
      top: -LENS_OVERFLOW_Y,
      bottom: -LENS_OVERFLOW_Y,
      left: BAR_PADDING - LENS_OVERFLOW_X,
    },
    lensGlass: {
      ...StyleSheet.absoluteFill,
      borderRadius: LENS_RADIUS,
    },
    lensBody: {
      ...StyleSheet.absoluteFill,
      borderRadius: LENS_RADIUS,
      borderWidth: ms(1),
      borderColor: colors.lensBorder,
      // Frosted left/right edges, drawn inside the lens.
      boxShadow: [
        `0 ${ms(6)}px ${ms(16)}px ${colors.lensShadow}`,
        `inset ${LENS_SIDE_GLOW}px 0 ${LENS_SIDE_GLOW}px -${ms(4)}px ${colors.lensGlow}`,
        `inset -${LENS_SIDE_GLOW}px 0 ${LENS_SIDE_GLOW}px -${ms(4)}px ${colors.lensGlow}`,
      ].join(', '),
    },
    tab: {
      flex: 1,
      height: '100%',
      justifyContent: 'center',
    },
    tabInner: {
      height: innerHeight,
      borderRadius: innerHeight / 2,
      alignItems: 'center',
      justifyContent: 'center',
      gap: ms(2),
    },
    tabLabel: {
      fontSize: ms(10),
      lineHeight: ms(12),
      fontWeight: '700',
    },
    badgeDot: {
      position: 'absolute',
      top: 0,
      right: -ms(2),
      width: ms(9),
      height: ms(9),
      borderRadius: ms(4.5),
      borderWidth: 1.5,
      borderColor: colors.badgeBorder,
      backgroundColor: colors.badge,
    },
    badgePill: {
      position: 'absolute',
      top: -ms(4),
      right: -ms(10),
      minWidth: ms(16),
      height: ms(16),
      paddingHorizontal: ms(4),
      borderRadius: ms(8),
      borderWidth: 1.5,
      borderColor: colors.badgeBorder,
      backgroundColor: colors.badge,
      alignItems: 'center',
      justifyContent: 'center',
    },
    badgeText: {
      color: colors.badgeText,
      fontSize: ms(9),
      lineHeight: ms(11),
      fontWeight: '700',
    },
    actionButton: {
      width: actionSize,
      height: actionSize,
      borderRadius: actionSize / 2,
      ...floating,
    },
    actionPressable: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
    },
  });
}

const plusStyles = StyleSheet.create({
  glyph: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Absolute children still centre on the parent's alignment in Yoga.
  vertical: {
    position: 'absolute',
  },
});
