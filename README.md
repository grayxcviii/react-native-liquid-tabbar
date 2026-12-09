# react-native-liquid-tabbar

An iOS 26–style floating tab bar for React Native, with a draggable liquid glass lens and a fallback for Android and older iOS.

<table align="center">
  <tr>
    <th>With the "+" button</th>
    <th>Without it (default)</th>
  </tr>
  <tr>
    <td><img src="docs/demo-with-action.gif" width="300" alt="Tab bar with the round + button beside it" /></td>
    <td><img src="docs/demo-without-action.gif" width="300" alt="Tab bar spanning the full width, no + button" /></td>
  </tr>
</table>

- A row of buttons with your own icons, labels, `onPress`, badges.
- A draggable glass lens that stretches and wobbles as it moves between tabs.
- An optional round action button (the "+" button) beside the bar, with a custom icon.
- Works standalone or as a drop-in `tabBar` for `@react-navigation/bottom-tabs`.

## Installation

```sh
npm install react-native-liquid-tabbar
```

Peer dependencies (install them if your app doesn't already have them):

```sh
npm install @callstack/liquid-glass react-native-gesture-handler react-native-reanimated react-native-worklets react-native-safe-area-context
```

Add `react-native-worklets/plugin` to your Babel config, wrap your app in `GestureHandlerRootView` and `SafeAreaProvider`, then run `pod install`.

## Usage

### Standalone

```tsx
import { LiquidTabBar, useLiquidTabBarInset } from 'react-native-liquid-tabbar';

function Screen() {
  const [index, setIndex] = useState(0);
  const bottomInset = useLiquidTabBarInset(); // pad scroll content by this

  return (
    <View style={{ flex: 1 }}>
      {/* content */}
      <LiquidTabBar
        activeIndex={index}
        onIndexChange={setIndex}
        items={[
          {
            key: 'home',
            label: 'Home',
            icon: ({ color, size, focused }) => (
              <HouseIcon color={color} size={size} weight={focused ? 'fill' : 'regular'} />
            ),
          },
          { key: 'chats', label: 'Chats', icon: <ChatIcon />, badge: 3 },
          { key: 'scan', label: 'Scan', icon: <ScanIcon />, onPress: openScanner },
        ]}
        actionButton={{
          icon: ({ color, size }) => <PlusIcon color={color} size={size} weight="bold" />,
          onPress: () => navigation.navigate('Create'),
          accessibilityLabel: 'Create',
        }}
      />
    </View>
  );
}
```

Leave out `activeIndex` to let the bar track focus itself (`defaultIndex` sets the starting tab).

### The "+" button is optional

By default the bar is just the row of buttons, spanning the width. Pass `actionButton` to add the round button beside it; its `icon` is yours too (leave it out for a plain "+").

**Without `actionButton`**: the row of buttons only.

<p align="center">
  <img src="docs/bar-without-action.gif" width="480" alt="Close-up: tab bar without the + button" />
</p>

```tsx
<LiquidTabBar items={items} activeIndex={index} onIndexChange={setIndex} />
```

**With `actionButton`**: the round button sits beside the bar (`position: 'left'` puts it on the other side).

<p align="center">
  <img src="docs/bar-with-action.gif" width="480" alt="Close-up: tab bar with the + button" />
</p>

```tsx
<LiquidTabBar
  items={items}
  activeIndex={index}
  onIndexChange={setIndex}
  actionButton={{
    icon: ({ color, size }) => <PlusIcon color={color} size={size} weight="bold" />,
    onPress: openCreate,
    accessibilityLabel: 'Create activity',
  }}
/>
```

### With React Navigation

```tsx
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { LiquidBottomTabBar } from 'react-native-liquid-tabbar';

const Tab = createBottomTabNavigator();

<Tab.Navigator
  screenOptions={{ headerShown: false }}
  tabBar={(props) => (
    <LiquidBottomTabBar
      {...props}
      actionButton={{ onPress: () => props.navigation.navigate('Create') }}
    />
  )}
>
  <Tab.Screen
    name="Home"
    component={HomeScreen}
    options={{ tabBarIcon: ({ color, size }) => <HouseIcon color={color} size={size} /> }}
  />
</Tab.Navigator>;
```

It reads `tabBarIcon`, `tabBarLabel` / `title`, `tabBarBadge`, `tabBarAccessibilityLabel` and `tabBarButtonTestID` from each screen, and emits `tabPress` / `tabLongPress` like the default tab bar.

## API

### `LiquidTabBar` props

| Prop | Type | Default | |
| --- | --- | --- | --- |
| `items` | `LiquidTabBarItem[]` | — | The buttons, left to right. |
| `activeIndex` | `number` | — | Controlled focused index. |
| `defaultIndex` | `number` | `0` | Starting index when uncontrolled. |
| `onIndexChange` | `(index, item) => void` | — | Focus changed by a tap or a drag. |
| `actionButton` | `LiquidTabBarActionButton` | — | Round button beside the bar. |
| `showLabels` | `'focused' \| 'always' \| 'never'` | `'focused'` | When labels show. |
| `draggable` | `boolean` | `true` | Drag the lens across tabs. |
| `colorScheme` | `'light' \| 'dark'` | system | Glass and default colors. |
| `colors` | `Partial<LiquidTabBarColors>` | ComeCrew palette | Override any color (see below). |
| `barHeight` | `number` | `ms(56)` | The action button matches it. |
| `iconSize` | `number` | `ms(26)` | Passed to icon render functions. |
| `maxWidth` | `number` | `480` | Widest the bar + button may grow. |
| `bottomInset` | `number` | safe area, min `ms(12)` | Space below the bar. |
| `style` / `barStyle` / `labelStyle` | styles | — | |

Sizes use the same moderate scale as `react-native-size-matters`' `ms()` (base width 350pt), so the bar matches ComeCrew on every screen size.

Default colors (`LIGHT_COLORS` / `DARK_COLORS` are exported):

| Key | Light | Dark |
| --- | --- | --- |
| `active` (focused tab, "+" icon) | `#FF5A36` | `#FF6B4A` |
| `inactive` | `#5F5E5E` | `#C8C6C5` |
| `background` (fallback fill) | `#FFFFFF` | `#1F2120` |
| `badge` | `#FF5A36` | `#FF6B4A` |
| `badgeBorder` | `#FFFFFF` | `#1F2120` |

Labels use the system bold font. ComeCrew uses Inter-Bold; pass `labelStyle={{ fontFamily: 'Inter-Bold' }}` to match it (the example app does).

### `LiquidTabBarItem`

| Field | Type | |
| --- | --- | --- |
| `key` | `string` | Unique key. |
| `icon` | `ReactNode \| ({ focused, color, size }) => ReactNode` | |
| `label` | `string` | |
| `onPress` | `() => void` | Runs on every tap, focused or not, and when a drag ends on it. |
| `onLongPress` | `() => void` | |
| `badge` | `boolean \| number \| string` | `true` shows a dot; otherwise a pill. |
| `accessibilityLabel`, `testID` | `string` | |

### `LiquidTabBarActionButton`

| Field | Type | |
| --- | --- | --- |
| `onPress` | `() => void` | Required. |
| `icon` | `ReactNode \| ({ color, size }) => ReactNode` | Defaults to "+". |
| `position` | `'left' \| 'right'` | Defaults to `'right'`. |
| `onLongPress`, `accessibilityLabel`, `testID`, `style` | | |

### `useLiquidTabBarInset({ barHeight?, bottomInset? })`

The height screens should leave at the bottom so content clears the floating bar.

## Example app

`example/` has the demo shown above: ComeCrew's five tabs with Phosphor icons, the unread dot on Chats, Inter fonts and the "+" button, over a Discover-style feed of activity photos so you can see the glass blur and refract real content. The "+ button" switch in the header adds or removes `actionButton` live.

```sh
yarn
cd example/ios && pod install && cd ../..
yarn example ios
```

## Contributing

- [Development workflow](CONTRIBUTING.md#development-workflow)
- [Sending a pull request](CONTRIBUTING.md#sending-a-pull-request)
- [Code of conduct](CODE_OF_CONDUCT.md)

## License

MIT
