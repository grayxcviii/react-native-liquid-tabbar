<h1 align="center">react-native-liquid-tabbar</h1>

<p align="center">
  A floating iOS 26–style tab bar for React Native.<br />
  Drag across it and a liquid glass lens follows your finger, stretching and wobbling between tabs.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/platform-iOS%20%7C%20Android-lightgrey" alt="iOS and Android" />
  <img src="https://img.shields.io/badge/license-MIT-blue" alt="MIT license" />
</p>

<table align="center">
  <tr>
    <th>With the "+" button</th>
    <th>Without it</th>
  </tr>
  <tr>
    <td><img src="docs/demo-with-action.gif" width="300" alt="Tab bar with a round + button beside it" /></td>
    <td><img src="docs/demo-without-action.gif" width="300" alt="Tab bar spanning the full width" /></td>
  </tr>
</table>

## Why

- **Real liquid glass** on iOS 26, with a clean solid fallback on Android and older iOS.
- **Drag to switch**: the lens tracks your finger and snaps to the nearest tab.
- **Your buttons**: any icon, label, `onPress`, or badge.
- **Optional "+" button** beside the bar, with your own icon.
- **Standalone or React Navigation**: use it on its own, or drop it in as a `tabBar`.

## Install

```sh
npm install react-native-liquid-tabbar \
  @callstack/liquid-glass react-native-gesture-handler react-native-reanimated \
  react-native-worklets react-native-safe-area-context
```

Then:

1. Add `'react-native-worklets/plugin'` to the `plugins` in `babel.config.js`.
2. Wrap your app in `GestureHandlerRootView` and `SafeAreaProvider`.
3. Run `cd ios && pod install`.

## Quick start

```tsx
import { LiquidTabBar } from 'react-native-liquid-tabbar';

const tabs = [
  { key: 'home', label: 'Home', icon: ({ color, size }) => <HouseIcon color={color} size={size} /> },
  { key: 'search', label: 'Search', icon: ({ color, size }) => <SearchIcon color={color} size={size} /> },
  { key: 'chats', label: 'Chats', icon: ({ color, size }) => <ChatIcon color={color} size={size} />, badge: true },
];

export function Screen() {
  const [index, setIndex] = useState(0);

  return (
    <View style={{ flex: 1 }}>
      {/* your screen */}
      <LiquidTabBar items={tabs} activeIndex={index} onIndexChange={setIndex} />
    </View>
  );
}
```

The bar floats over your content. Pad scrollable content with `useLiquidTabBarInset()` so its last item isn't hidden behind the bar:

```tsx
const inset = useLiquidTabBarInset();
<ScrollView contentContainerStyle={{ paddingBottom: inset }} />
```

## The "+" button

The button is off by default. Pass `actionButton` to add it.

```tsx
<LiquidTabBar
  items={tabs}
  activeIndex={index}
  onIndexChange={setIndex}
  actionButton={{
    icon: ({ color, size }) => <PlusIcon color={color} size={size} />, // optional, defaults to "+"
    onPress: openComposer,
    accessibilityLabel: 'Create',
  }}
/>
```

| Without `actionButton` | With `actionButton` |
| :---: | :---: |
| <img src="docs/bar-without-action.gif" width="400" alt="Bar without the + button" /> | <img src="docs/bar-with-action.gif" width="400" alt="Bar with the + button" /> |

Set `position: 'left'` to put it on the other side.

## React Navigation

```tsx
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { LiquidBottomTabBar } from 'react-native-liquid-tabbar';

const Tab = createBottomTabNavigator();

<Tab.Navigator
  screenOptions={{ headerShown: false }}
  tabBar={(props) => <LiquidBottomTabBar {...props} />}
>
  <Tab.Screen
    name="Home"
    component={HomeScreen}
    options={{ tabBarIcon: ({ color, size }) => <HouseIcon color={color} size={size} /> }}
  />
</Tab.Navigator>;
```

It reads `tabBarIcon`, `tabBarLabel` / `title` and `tabBarBadge` from each screen, and fires `tabPress` / `tabLongPress` like the default tab bar. The other `LiquidTabBar` props, such as `actionButton` and `colors`, work here too.

## API

<details>
<summary><b><code>LiquidTabBar</code> props</b></summary>

| Prop | Type | Default | |
| --- | --- | --- | --- |
| `items` | `LiquidTabBarItem[]` | required | The buttons, left to right. |
| `activeIndex` | `number` | | Selected tab. Leave it out and the bar tracks the selection itself. |
| `defaultIndex` | `number` | `0` | Starting tab when `activeIndex` isn't set. |
| `onIndexChange` | `(index, item) => void` | | The selection changed, by a tap or a drag. |
| `actionButton` | `LiquidTabBarActionButton` | | Adds the round button. |
| `showLabels` | `'focused' \| 'always' \| 'never'` | `'focused'` | When labels show. |
| `draggable` | `boolean` | `true` | Drag the lens across tabs. |
| `colorScheme` | `'light' \| 'dark'` | system | |
| `colors` | `Partial<LiquidTabBarColors>` | orange theme | Override any color. |
| `barHeight` | `number` | ~56 | Scales with screen width. The "+" button matches it. |
| `iconSize` | `number` | ~26 | Passed to your icon functions. |
| `maxWidth` | `number` | `480` | Widest the bar may grow. |
| `bottomInset` | `number` | safe area | Space below the bar. |
| `style`, `barStyle`, `labelStyle` | styles | | |

</details>

<details>
<summary><b><code>LiquidTabBarItem</code></b></summary>

| Field | Type | |
| --- | --- | --- |
| `key` | `string` | Unique. |
| `icon` | `ReactNode \| ({ focused, color, size }) => ReactNode` | |
| `label` | `string` | |
| `onPress` | `() => void` | Runs on every tap, and when a drag ends on this tab. |
| `onLongPress` | `() => void` | |
| `badge` | `boolean \| number \| string` | `true` shows a dot; a number or text shows a pill. |
| `accessibilityLabel`, `testID` | `string` | |

</details>

<details>
<summary><b><code>LiquidTabBarActionButton</code></b></summary>

| Field | Type | |
| --- | --- | --- |
| `onPress` | `() => void` | Required. |
| `icon` | `ReactNode \| ({ color, size }) => ReactNode` | Defaults to "+". |
| `position` | `'left' \| 'right'` | Defaults to `'right'`. |
| `onLongPress`, `accessibilityLabel`, `testID`, `style` | | |

</details>

<details>
<summary><b>Colors</b></summary>

`LIGHT_COLORS` and `DARK_COLORS` are exported. Override any key with `colors`.

| Key | Light | Dark |
| --- | --- | --- |
| `active`: selected tab, "+" icon | `#FF5A36` | `#FF6B4A` |
| `inactive` | `#5F5E5E` | `#C8C6C5` |
| `background`: fallback fill without glass | `#FFFFFF` | `#1F2120` |
| `badge` | `#FF5A36` | `#FF6B4A` |

Labels use the system bold font. Pass `labelStyle={{ fontFamily: 'YourFont-Bold' }}` to use your own font.

</details>

## Example app

The demo above lives in [`example/`](example). It shows a photo feed behind the bar, so you can see the glass at work, and a switch to turn the "+" button on and off.

```sh
yarn
cd example/ios && pod install && cd ../..
yarn example ios     # or: yarn example android
```

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) and the [code of conduct](CODE_OF_CONDUCT.md).

## License

MIT
