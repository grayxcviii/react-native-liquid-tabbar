import { describe, expect, it, jest } from '@jest/globals';
import type React from 'react';
import type { ReactElement } from 'react';
import { Text, View } from 'react-native';
import { render, screen } from '@testing-library/react-native';

const items = [
  { key: 'a', label: 'A', icon: <Text>a</Text> },
  { key: 'b', label: 'B', icon: <Text>b</Text> },
];

async function renderInRoot(ui: ReactElement) {
  const { GestureHandlerRootView } = require('react-native-gesture-handler');
  return render(<GestureHandlerRootView>{ui}</GestureHandlerRootView>);
}

describe('without liquid glass', () => {
  it('draws the app-supplied fallback background behind the bar and button', async () => {
    const { LiquidTabBar } = require('../index');
    await renderInRoot(
      <LiquidTabBar
        items={items}
        actionButton={{ onPress: () => {} }}
        fallbackBackground={<View testID="blur" />}
      />
    );
    expect(screen.getAllByTestId('blur')).toHaveLength(2);
  });
});

describe('Gesture Handler 2 (no hook API)', () => {
  it('builds the lens drag with Gesture.Pan()', async () => {
    let LiquidTabBar: typeof import('../index').LiquidTabBar | undefined;
    let Root: React.ComponentType<{ children: ReactElement }> | undefined;
    let panCalls = 0;
    // Share one React and React Native with the test renderer.
    const react = require('react');
    const reactNative = require('react-native');
    const reanimated = require('react-native-reanimated');
    const safeArea = require('react-native-safe-area-context');
    jest.isolateModules(() => {
      jest.doMock('react', () => react);
      jest.doMock('react-native', () => reactNative);
      jest.doMock('react-native-reanimated', () => reanimated);
      jest.doMock('react-native-safe-area-context', () => safeArea);
      jest.doMock('react-native-gesture-handler', () => {
        const actual = jest.requireActual(
          'react-native-gesture-handler'
        ) as Record<string, unknown> & {
          Gesture: { Pan: () => unknown };
        };
        return {
          ...actual,
          usePanGesture: undefined,
          Gesture: {
            ...actual.Gesture,
            Pan: () => {
              panCalls += 1;
              return actual.Gesture.Pan();
            },
          },
        };
      });
      LiquidTabBar = require('../index').LiquidTabBar;
      Root = require('react-native-gesture-handler').GestureHandlerRootView;
    });
    const Bar = LiquidTabBar!;
    const IsolatedRoot = Root!;
    await render(
      <IsolatedRoot>
        <Bar items={items} />
      </IsolatedRoot>
    );
    expect(screen.getAllByRole('tab')).toHaveLength(2);
    expect(panCalls).toBeGreaterThan(0);
  });
});

describe('liquid glass auto-detection', () => {
  /** Loads the library in isolation with a stand-in for liquid-glass. */
  async function renderWith(liquidGlass: () => unknown) {
    const react = require('react');
    const reactNative = require('react-native');
    const reanimated = require('react-native-reanimated');
    const safeArea = require('react-native-safe-area-context');
    let Bar: typeof import('../index').LiquidTabBar | undefined;
    let Root: React.ComponentType<{ children: ReactElement }> | undefined;
    // Earlier tests leave the setup's liquid-glass mock in the shared
    // registry, which isolateModules would reuse over this test's doMock.
    jest.resetModules();
    jest.isolateModules(() => {
      jest.doMock('react', () => react);
      jest.doMock('react-native', () => reactNative);
      jest.doMock('react-native-reanimated', () => reanimated);
      jest.doMock('react-native-safe-area-context', () => safeArea);
      jest.doMock('@callstack/liquid-glass', liquidGlass);
      Bar = require('../index').LiquidTabBar;
      Root = require('react-native-gesture-handler').GestureHandlerRootView;
    });
    const B = Bar!;
    const R = Root!;
    await render(
      <R>
        <B items={items} actionButton={{ onPress: () => {} }} />
      </R>
    );
  }

  it('uses the glass view when liquid-glass is installed and supported', async () => {
    await renderWith(() => {
      const { View: GlassView } = require('react-native');
      return {
        isLiquidGlassSupported: true,
        LiquidGlassView: (props: object) => (
          <GlassView testID="glass" {...props} />
        ),
      };
    });
    // Bar, lens and "+" button.
    expect(screen.getAllByTestId('glass')).toHaveLength(3);
  });

  it('falls back when liquid-glass is not installed', async () => {
    await renderWith(() => {
      throw new Error("Cannot find module '@callstack/liquid-glass'");
    });
    expect(screen.queryByTestId('glass')).toBeNull();
    expect(screen.getAllByRole('tab')).toHaveLength(2);
  });
});
