<h1 align="center">react-native-liquid-tabbar</h1>

<p align="center">
  <b>The iOS 26 Liquid Glass tab bar, for React Native.</b>
</p>

<p align="center">
  A tab bar that floats above your content, with a glass lens you can drag between tabs.<br />
  The lens stretches, wobbles and snaps into place like the real thing, and you can add it in a few lines.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/platform-iOS%20%7C%20Android-lightgrey" alt="iOS and Android" />
  <img src="https://img.shields.io/badge/TypeScript-ready-3178C6" alt="TypeScript" />
  <img src="https://img.shields.io/badge/New%20Architecture-supported-success" alt="New Architecture" />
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

- ✨ **Real liquid glass** on iOS 26, with a see-through bar everywhere else.
- 👆 **Drag to switch**: slide your finger along the bar and the lens follows.
- 🎨 **Yours to style**: any icon library, labels, badges, colors, light and dark.
- ➕ **Optional "+" button** beside the bar for your main action.
- 🧭 **Works with React Navigation**, or on its own with plain state.

```tsx
<LiquidTabBar items={tabs} activeIndex={tab} onIndexChange={setTab} />
```

---

## Installation

**Requirements:** React Native **0.76+**.

| Your app | What you get |
| --- | --- |
| React Native 0.80+, built with Xcode 26, running on iOS 26 | Real liquid glass |
| React Native 0.76+ (Android, older iOS, or without `@callstack/liquid-glass`) | Everything works. The bar is see-through instead of glass |

Gesture Handler 2 and 3 and Reanimated 3 and 4 all work; the bar picks the right API for whichever your app has.

### 1. Install the package

```sh
npm install react-native-liquid-tabbar
```

### 2. Install the libraries it needs

Skip any your app already has.

```sh
npm install react-native-reanimated react-native-gesture-handler react-native-safe-area-context
```

For the glass effect (React Native 0.80+ only), also install:

```sh
npm install @callstack/liquid-glass
```

> **On React Native 0.76 – 0.79,** or if you skip `@callstack/liquid-glass`, import from the `no-glass` entry instead. Everything else in this README stays the same:
>
> ```tsx
> import { LiquidTabBar } from 'react-native-liquid-tabbar/no-glass';
> ```

| Library | What it does here | Required? |
| --- | --- | --- |
| `react-native-reanimated` | Smooth lens animation | Yes |
| `react-native-gesture-handler` | Dragging the lens | Yes |
| `react-native-safe-area-context` | Keeps the bar above the home indicator | Yes |
| `@callstack/liquid-glass` | The glass effect on iOS 26 | Optional, RN 0.80+ |

<details>
<summary>Which versions for my React Native?</summary>

| React Native | Reanimated | Gesture Handler |
| --- | --- | --- |
| 0.76 – 0.77 | 3.16 – 3.18 | 2.x |
| 0.78 – 0.81 | 3.17 – 3.19, or 4.0 – 4.3 | 2.x |
| 0.82 – 0.85 | 4.1 – 4.6 | 2.x or 3.x |
| 0.86 – 0.88 | 4.6 – 4.7 | 2.x or 3.x |

Reanimated 4 also needs `react-native-worklets` (install the version its docs list). Gesture Handler 2.20 or newer is needed; 3.x works from React Native 0.82.

</details>

### 3. Add the Babel plugin

Open `babel.config.js` at the root of your app and add the plugin for your Reanimated version. It must be the **last** item in `plugins`.

```js
module.exports = {
  presets: ['module:@react-native/babel-preset'],
  plugins: [
    // ...your other plugins
    'react-native-worklets/plugin', // Reanimated 4. On Reanimated 3: 'react-native-reanimated/plugin'
  ],
};
```

### 4. Wrap your app

In your root component (usually `App.tsx`), wrap everything in `GestureHandlerRootView` and `SafeAreaProvider`:

```tsx
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        {/* the rest of your app */}
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
```

### 5. Rebuild the app

The new libraries include native code, so you need a fresh build. A reload isn't enough.

```sh
cd ios && pod install && cd ..
npx react-native start --reset-cache   # clear the cache so the Babel plugin takes effect
npx react-native run-ios               # or: npx react-native run-android
```

> Using Expo? `@callstack/liquid-glass` doesn't run in Expo Go, so for the glass effect make a development build with `npx expo run:ios`.

---

## Usage

```tsx
import { useState } from 'react';
import { View } from 'react-native';
import { HouseIcon, MagnifyingGlassIcon, UserIcon } from 'phosphor-react-native';
import { LiquidTabBar, type LiquidTabBarItem } from 'react-native-liquid-tabbar';

const tabs: LiquidTabBarItem[] = [
  {
    key: 'home',
    label: 'Home',
    icon: ({ color, size }) => <HouseIcon color={color} size={size} />,
  },
  {
    key: 'search',
    label: 'Search',
    icon: ({ color, size }) => <MagnifyingGlassIcon color={color} size={size} />,
  },
  {
    key: 'profile',
    label: 'Profile',
    icon: ({ color, size }) => <UserIcon color={color} size={size} />,
  },
];

export default function MainScreen() {
  const [tab, setTab] = useState(0);

  return (
    <View style={{ flex: 1 }}>
      {tab === 0 && <HomeScreen />}
      {tab === 1 && <SearchScreen />}
      {tab === 2 && <ProfileScreen />}

      <LiquidTabBar items={tabs} activeIndex={tab} onIndexChange={setTab} />
    </View>
  );
}
```

That's all you need. `activeIndex` is the selected tab, and `onIndexChange` runs when the user taps or drags to a new one.

> The examples use [phosphor-react-native](https://github.com/duongdev/phosphor-react-native) icons, but any icon library works (`react-native-vector-icons`, `lucide-react-native`, your own SVGs...).

### Icons

`icon` is a function that gets `{ color, size, focused }`. Pass `color` and `size` to your icon, and it turns orange when its tab is selected and grey otherwise.

Use `focused` to swap the icon style when the tab is selected:

```tsx
icon: ({ color, size, focused }) => (
  <HouseIcon color={color} size={size} weight={focused ? 'fill' : 'regular'} />
),
```

### Badges

```tsx
{
  key: 'chats',
  label: 'Chats',
  icon: ({ color, size }) => <ChatCircleIcon color={color} size={size} />,
  badge: 5, // shows a pill with "5"; use `true` for a plain dot
}
```

### Keep content above the bar

The bar floats over your screen. Add bottom padding to scrolling lists so the last item isn't hidden:

```tsx
import { useLiquidTabBarInset } from 'react-native-liquid-tabbar';

const bottom = useLiquidTabBarInset();

<ScrollView contentContainerStyle={{ paddingBottom: bottom }}>...</ScrollView>
```

---

## The "+" button

The "+" button doesn't show unless you add it with `actionButton`:

```tsx
<LiquidTabBar
  items={tabs}
  activeIndex={tab}
  onIndexChange={setTab}
  actionButton={{
    onPress: () => console.log('create'),
  }}
/>
```

| Without `actionButton` | With `actionButton` |
| :---: | :---: |
| <img src="docs/bar-without-action.gif" width="400" alt="Bar without the + button" /> | <img src="docs/bar-with-action.gif" width="400" alt="Bar with the + button" /> |

You can change the icon or move the button to the left:

```tsx
actionButton={{
  onPress: openComposer,
  icon: ({ color, size }) => <PlusIcon color={color} size={size} weight="bold" />,
  position: 'left',
}}
```

---

## Without liquid glass

On Android, on iOS before 26, or without `@callstack/liquid-glass`, the bar uses a see-through fill (85% white, or 85% dark in dark mode), so your content still shows through.

Change how see-through it is with `colors.background`:

```tsx
<LiquidTabBar colors={{ background: 'rgba(255, 255, 255, 0.5)' }} ... />
```

Or pass any view as `fallbackBackground` for real frosted glass, such as a blur from [`@react-native-community/blur`](https://github.com/Kureev/react-native-blur) or [`expo-blur`](https://docs.expo.dev/versions/latest/sdk/blur-view/). It's clipped to the bar's shape for you:

```tsx
import { BlurView } from '@react-native-community/blur';

<LiquidTabBar
  fallbackBackground={<BlurView blurType="light" blurAmount={20} style={StyleSheet.absoluteFill} />}
  ...
/>
```

---

## With React Navigation

Already using `@react-navigation/bottom-tabs`? Pass `LiquidBottomTabBar` as the navigator's `tabBar`. It reads the icon, label and badge from each screen's `options`, so you set your screens up as usual.

```tsx
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { LiquidBottomTabBar } from 'react-native-liquid-tabbar';

const Tab = createBottomTabNavigator();

export function Tabs() {
  return (
    <Tab.Navigator
      screenOptions={{ headerShown: false }}
      tabBar={(props) => <LiquidBottomTabBar {...props} />}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          tabBarIcon: ({ color, size }) => <HouseIcon color={color} size={size} />,
        }}
      />
      <Tab.Screen
        name="Chats"
        component={ChatsScreen}
        options={{
          tabBarIcon: ({ color, size }) => <ChatCircleIcon color={color} size={size} />,
          tabBarBadge: 3,
        }}
      />
    </Tab.Navigator>
  );
}
```

To add the "+" button here, pass it the same way: `<LiquidBottomTabBar {...props} actionButton={{ onPress: ... }} />`.

---

## Props

### `LiquidTabBar`

| Prop | What it does | Default |
| --- | --- | --- |
| `items` | The tabs to show (see **Tab item** below). **Required.** | |
| `activeIndex` | Which tab is selected (0 = first). | |
| `onIndexChange` | Called with the new index when the user picks a tab. | |
| `actionButton` | Adds the round "+" button (see below). | none |
| `showLabels` | When to show labels: `'focused'` (selected tab only), `'always'`, or `'never'`. | `'focused'` |
| `draggable` | Set to `false` to turn off dragging the lens. | `true` |
| `colorScheme` | Force `'light'` or `'dark'`. | follows the phone |
| `colors` | Change the colors, e.g. `{ active: '#007AFF' }`. | orange |
| `barHeight` | Height of the bar. | about 56 |
| `iconSize` | Size passed to your icon function. | about 26 |
| `labelStyle` | Style for labels, e.g. `{ fontFamily: 'Inter-Bold' }`. | |
| `fallbackBackground` | What to draw behind the bar where glass isn't available, e.g. a blur view (see **Without liquid glass**). | see-through fill |

<details>
<summary>More props</summary>

| Prop | What it does | Default |
| --- | --- | --- |
| `defaultIndex` | Starting tab if you don't pass `activeIndex`. The bar then keeps track of the selection itself. | `0` |
| `maxWidth` | Widest the bar can get, useful on tablets. | `480` |
| `bottomInset` | Space under the bar. | safe area |
| `style` | Style for the outer container. | |
| `barStyle` | Style for the bar itself. | |

</details>

### Tab item

| Field | What it does |
| --- | --- |
| `key` | A unique id for the tab. **Required.** |
| `icon` | An element, or a function `({ color, size, focused }) => element`. **Required.** |
| `label` | Text under the icon. |
| `badge` | `true` for a dot, or a number or text for a pill. |
| `onPress` | Runs every time this tab is tapped, even if it's already selected. Handy for scroll-to-top. |
| `onLongPress` | Runs on long press. |
| `accessibilityLabel` | What screen readers say. Defaults to the label. |

### `actionButton`

| Field | What it does |
| --- | --- |
| `onPress` | Runs when the button is tapped. **Required.** |
| `icon` | An element, or a function `({ color, size }) => element`. Defaults to a "+". |
| `position` | `'right'` (default) or `'left'`. |
| `accessibilityLabel` | What screen readers say, e.g. `'Create post'`. |

### Colors

Pass only the colors you want to change:

```tsx
<LiquidTabBar colors={{ active: '#007AFF', inactive: '#8E8E93' }} ... />
```

| Key | Used for | Light | Dark |
| --- | --- | --- | --- |
| `active` | Selected tab and the "+" icon | `#FF5A36` | `#FF6B4A` |
| `inactive` | Other tabs | `#5F5E5E` | `#C8C6C5` |
| `background` | Bar fill where glass isn't available | white, 85% | `#1F2120`, 85% |
| `border` | Thin outline of that fill, so the bar keeps its shape over white content | black, 8% | white, 12% |
| `badge` | Badge dot or pill | `#FF5A36` | `#FF6B4A` |

---

## Run the example

The demo above lives in [`example/`](example):

```sh
yarn
cd example/ios && pod install && cd ../..
yarn example ios     # or: yarn example android
```

## License

MIT
