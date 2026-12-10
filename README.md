<h1 align="center">react-native-liquid-tabbar</h1>

<p align="center">
  <b>The iOS 26 Liquid Glass tab bar, for React Native.</b>
</p>

<p align="center">
  Give your app the tab bar from iOS 26: a floating pill of real liquid glass,<br />
  with a lens that follows your finger from tab to tab, stretching, wobbling and snapping into place.
</p>

<p align="center">
  A few lines to add. No native code to write. Looks right on Android and older iOS too.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/platform-iOS%20%7C%20Android-lightgrey" alt="iOS and Android" />
  <img src="https://img.shields.io/badge/React%20Native-0.76%2B-61DAFB" alt="React Native 0.76+" />
  <img src="https://img.shields.io/badge/Expo-dev%20build-000020" alt="Expo development build" />
  <img src="https://img.shields.io/badge/TypeScript-ready-3178C6" alt="TypeScript" />
  <img src="https://img.shields.io/badge/license-MIT-blue" alt="MIT license" />
</p>

<table align="center">
  <tr>
    <th>With the "+" button</th>
    <th>Without it</th>
  </tr>
  <tr>
    <td><img src="docs/demo-with-action.gif" width="280" alt="Dragging the lens across the tab bar with a + button" /></td>
    <td><img src="docs/demo-without-action.gif" width="280" alt="Dragging the lens across the full-width tab bar" /></td>
  </tr>
</table>

| | |
| --- | --- |
| ✨ **Real liquid glass** | Apple's own iOS 26 glass, not an imitation. Turned on automatically when the device has it. |
| 👆 **Feels alive** | Drag across the bar and the lens chases your finger, then springs onto the nearest tab. |
| 🤖 **Works everywhere** | On Android and older iOS it becomes a clean see-through bar, with nothing to configure. |
| ➕ **A "+" when you need it** | An optional round action button for your app's main action. |
| 🎨 **Make it yours** | Any icon library, badges, colors, fonts, light and dark mode. |
| 🧭 **Fits your setup** | A drop-in `tabBar` for React Navigation, or a plain component with `useState`. |

---

## Installation

### Requirements

| | |
| --- | --- |
| React Native | **0.76 or newer** |
| Liquid glass (optional) | React Native 0.80+, built with **Xcode 26**, running on **iOS 26** |
| Expo | Development build (not Expo Go) |

### 1. Install the packages

```sh
npm install react-native-liquid-tabbar \
  react-native-reanimated react-native-gesture-handler react-native-safe-area-context
```

For real glass on iOS 26 (React Native 0.80+), also install:

```sh
npm install @callstack/liquid-glass
```

| Package | Why | Required |
| --- | --- | --- |
| `react-native-reanimated` | Animates the lens | ✓ |
| `react-native-gesture-handler` | Lets you drag the lens | ✓ |
| `react-native-safe-area-context` | Keeps the bar above the home indicator | ✓ |
| `@callstack/liquid-glass` | Real glass on iOS 26 | Optional |

Using Reanimated 4? It also needs `react-native-worklets` (`npm install react-native-worklets`). Skip any package your app already has. If you're not sure which versions fit your React Native, see [Versions](#versions).

### 2. Add the Babel plugin

Open `babel.config.js` at the root of your project and add the plugin as the **last** item in `plugins`.

**Reanimated 4:**

```js
// babel.config.js
module.exports = {
  presets: ['module:@react-native/babel-preset'],
  plugins: [
    // ...other plugins
    'react-native-worklets/plugin', // must be last
  ],
};
```

**Reanimated 3:**

```js
// babel.config.js
module.exports = {
  presets: ['module:@react-native/babel-preset'],
  plugins: [
    // ...other plugins
    'react-native-reanimated/plugin', // must be last
  ],
};
```

> On Expo, skip this step: `babel-preset-expo` adds the plugin for you.

### 3. Wrap your app

In your root component (usually `App.tsx`), wrap everything in `GestureHandlerRootView` and `SafeAreaProvider`:

```tsx
// App.tsx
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

> Using Expo Router? Do this in `app/_layout.tsx`.

### 4. Rebuild the app

These packages include native code, so reloading isn't enough. You need a new build.

**iOS**

```sh
cd ios && pod install && cd ..
npx react-native start --reset-cache    # clears the cache so the Babel plugin is picked up
npx react-native run-ios
```

For glass, build with Xcode 26 and run on an iOS 26 simulator or device.

**Android**

```sh
npx react-native start --reset-cache
npx react-native run-android
```

**Expo**

```sh
npx expo install react-native-reanimated react-native-gesture-handler \
  react-native-safe-area-context
npx expo install @callstack/liquid-glass   # optional, for glass
npx expo run:ios                            # or: npx expo run:android
```

**That's it. Glass needs no setup.** If `@callstack/liquid-glass` is installed and the app runs on iOS 26, you get real glass. Otherwise you get a see-through bar automatically.

<details>
<summary><b>Something not working?</b></summary>

| Problem | Fix |
| --- | --- |
| Error mentioning the Reanimated or worklets Babel plugin | Check step 2, then restart Metro with `--reset-cache`. |
| "GestureDetector must be used as a descendant of GestureHandlerRootView" | Check step 3. |
| No glass, only the see-through bar | Glass needs `@callstack/liquid-glass`, React Native 0.80+, Xcode 26 and iOS 26. Run `pod install` and rebuild after installing it. |
| The bar covers the end of a list | Add bottom padding with `useLiquidTabBarInset()` (see [Usage](#usage)). |
| React Native 0.76 – 0.79 fails to build in Xcode 26 with `fmt` errors | That's a React Native issue, not this library. Add this inside `post_install` in your `Podfile`, then `pod install`: <br/>`installer.pods_project.targets.each { \|t\| t.build_configurations.each { \|c\| c.build_settings['CLANG_CXX_LANGUAGE_STANDARD'] = 'c++17' } if t.name == 'fmt' }` |

</details>

<details id="versions">
<summary><b>Versions</b></summary>

| React Native | Reanimated | Gesture Handler | Glass |
| --- | --- | --- | --- |
| 0.76 – 0.77 | 3.16 – 3.18 | 2.20+ | – |
| 0.78 – 0.79 | 3.17 – 3.19 or 4.0 – 4.1 | 2.20+ | – |
| 0.80 – 0.81 | 3.18 – 3.19 or 4.0 – 4.3 | 2.20+ | ✓ |
| 0.82 – 0.85 | 4.1 – 4.6 | 2.20+ or 3.x | ✓ |
| 0.86 – 0.88 | 4.6 – 4.7 | 2.20+ or 3.x | ✓ |

The bar picks the right API for whichever Reanimated (3 or 4) and Gesture Handler (2 or 3) your app has.

</details>

---

## Usage

```tsx
import { useState } from 'react';
import { View } from 'react-native';
import { LiquidTabBar, type LiquidTabBarItem } from 'react-native-liquid-tabbar';
import { HouseIcon, MagnifyingGlassIcon, UserIcon } from 'phosphor-react-native'; // any icon library

// 1. Describe your tabs
const tabs: LiquidTabBarItem[] = [
  { key: 'home', label: 'Home',
    icon: ({ color, size }) => <HouseIcon color={color} size={size} /> },
  { key: 'search', label: 'Search',
    icon: ({ color, size }) => <MagnifyingGlassIcon color={color} size={size} /> },
  { key: 'profile', label: 'Profile',
    icon: ({ color, size }) => <UserIcon color={color} size={size} /> },
];

export default function Main() {
  // 2. Remember which tab is selected
  const [tab, setTab] = useState(0);

  return (
    <View style={{ flex: 1 }}>
      {/* 3. Show that tab's screen */}
      {tab === 0 && <HomeScreen />}
      {tab === 1 && <SearchScreen />}
      {tab === 2 && <ProfileScreen />}

      {/* 4. Add the tab bar last, so it floats on top */}
      <LiquidTabBar items={tabs} activeIndex={tab} onIndexChange={setTab} />
    </View>
  );
}
```

Your icon gets `color` and `size`: orange when selected, grey otherwise.

Inside each screen, pad scrolling content so the last item isn't hidden behind the bar:

```tsx
import { useLiquidTabBarInset } from 'react-native-liquid-tabbar';

const bottom = useLiquidTabBarInset();
<ScrollView contentContainerStyle={{ paddingBottom: bottom }}>...</ScrollView>
```

---

## Customize

### The "+" button

```tsx
<LiquidTabBar
  items={tabs}
  activeIndex={tab}
  onIndexChange={setTab}
  actionButton={{
    onPress: () => openCreateScreen(),                                // required
    icon: ({ color, size }) => <PlusIcon color={color} size={size} />, // optional, default "+"
    position: 'right',                                                 // or 'left'
  }}
/>
```

Leave out `actionButton` and the bar spans the full width.

### Tabs

```tsx
const tabs: LiquidTabBarItem[] = [
  {
    key: 'home',
    label: 'Home',
    // filled icon on the selected tab
    icon: ({ color, size, focused }) => (
      <HouseIcon color={color} size={size} weight={focused ? 'fill' : 'regular'} />
    ),
    // runs on every tap, even on the selected tab (e.g. scroll to top)
    onPress: () => listRef.current?.scrollToOffset({ offset: 0 }),
  },
  {
    key: 'chats',
    label: 'Chats',
    icon: ({ color, size }) => <ChatCircleIcon color={color} size={size} />,
    badge: 3, // a pill with "3"; use `true` for a dot
  },
];
```

### Look

```tsx
<LiquidTabBar
  items={tabs}
  activeIndex={tab}
  onIndexChange={setTab}
  colors={{ active: '#007AFF', inactive: '#8E8E93' }} // selected / other tabs
  showLabels="always"                                  // 'focused' (default), 'always', 'never'
  labelStyle={{ fontFamily: 'Inter-Bold' }}            // your font
  colorScheme="dark"                                   // force a theme (default: follows the phone)
  draggable={false}                                    // turn off dragging
/>
```

### Without glass (Android, iOS before 26)

The bar is see-through instead. You can tune it:

```tsx
// more or less see-through (default: 95% white, or 95% dark)
<LiquidTabBar colors={{ background: 'rgba(255, 255, 255, 0.6)' }} ... />

// or a real blur, with @react-native-community/blur or expo-blur
<LiquidTabBar
  fallbackBackground={<BlurView blurType="light" blurAmount={20} style={StyleSheet.absoluteFill} />}
  ...
/>
```

---

## With React Navigation

Pass `LiquidBottomTabBar` as the `tabBar`. Icons, labels and badges come from each screen's `options`:

```tsx
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { LiquidBottomTabBar } from 'react-native-liquid-tabbar';

const Tab = createBottomTabNavigator();

export function Tabs() {
  return (
    <Tab.Navigator
      tabBar={(props) => <LiquidBottomTabBar {...props} />}
      screenOptions={{ headerShown: false }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{ tabBarIcon: ({ color, size }) => <HouseIcon color={color} size={size} /> }}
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

Every option from **Customize** works here too, e.g. `<LiquidBottomTabBar {...props} actionButton={{ onPress: openCreate }} />`.

---

<details>
<summary><b>All props</b></summary>

**`<LiquidTabBar>`**

| Prop | What it does | Default |
| --- | --- | --- |
| `items` | Your tabs. **Required.** | |
| `activeIndex` | Selected tab (`0` = first). | |
| `onIndexChange` | Called with the new index when the user picks a tab. | |
| `actionButton` | Adds the round "+" button. | none |
| `showLabels` | `'focused'`, `'always'` or `'never'`. | `'focused'` |
| `draggable` | Drag the lens across tabs. | `true` |
| `colors` | Any of the colors below. | orange |
| `colorScheme` | `'light'` or `'dark'`. | follows the phone |
| `labelStyle` | Style for the labels. | |
| `fallbackBackground` | Drawn behind the bar when there's no glass. | see-through |
| `barHeight` / `iconSize` | Bar height / icon size. | ~56 / ~26 |
| `maxWidth` | Widest the bar can get. | `480` |
| `bottomInset` | Space under the bar. | safe area |
| `defaultIndex` | First tab when you don't pass `activeIndex`. | `0` |
| `style` / `barStyle` | Container / bar style. | |

**Each tab:** `key` (required), `icon` (required), `label`, `badge`, `onPress`, `onLongPress`, `accessibilityLabel`, `testID`.

**`actionButton`:** `onPress` (required), `icon`, `position` (`'right'` or `'left'`), `onLongPress`, `accessibilityLabel`, `testID`, `style`.

**`colors`:**

| Key | Used for | Light | Dark |
| --- | --- | --- | --- |
| `active` | Selected tab, "+" icon | `#FF5A36` | `#FF6B4A` |
| `inactive` | Other tabs | `#5F5E5E` | `#C8C6C5` |
| `badge` | Badge | `#FF5A36` | `#FF6B4A` |
| `background` | Bar without glass | 95% white | 95% dark |
| `border` | Outline of that bar | 8% black | 12% white |

</details>

## Example app

The demo above lives in [`example/`](example):

```sh
yarn
cd example/ios && pod install && cd ../..
yarn example ios     # or: yarn example android
```

## License

MIT
