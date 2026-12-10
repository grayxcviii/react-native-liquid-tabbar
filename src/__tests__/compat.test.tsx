import { describe, expect, it, jest } from '@jest/globals';
import type React from 'react';
import type { ReactElement } from 'react';
import { Text, View } from 'react-native';
import { render, screen } from '@testing-library/react-native';

import { isOpaqueColor } from '../isOpaqueColor';

describe('isOpaqueColor', () => {
  it.each([
    ['#fff', true],
    ['#FFFFFF', true],
    ['#ffff', true],
    ['#ffffffff', true],
    ['white', true],
    ['rgb(255, 255, 255)', true],
    ['rgba(255, 255, 255, 1)', true],
    ['transparent', false],
    ['#fff8', false],
    ['#ffffff80', false],
    ['rgba(255, 255, 255, 0.75)', false],
    ['rgb(0 0 0 / 50%)', false],
    ['hsla(0, 0%, 100%, 0.4)', false],
  ])('%s → %s', (color, opaque) => {
    expect(isOpaqueColor(color)).toBe(opaque);
  });
});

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

describe('no-glass entry', () => {
  it('never loads @callstack/liquid-glass', () => {
    let loaded = false;
    let entry: Record<string, unknown> | undefined;
    jest.isolateModules(() => {
      jest.doMock('@callstack/liquid-glass', () => {
        loaded = true;
        return {};
      });
      entry = require('../no-glass');
    });
    expect(loaded).toBe(false);
    expect(Object.keys(entry!)).toEqual(
      expect.arrayContaining([
        'LiquidTabBar',
        'LiquidBottomTabBar',
        'useLiquidTabBarInset',
      ])
    );
  });
});
