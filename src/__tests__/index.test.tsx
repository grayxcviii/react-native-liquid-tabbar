import { describe, expect, it, jest } from '@jest/globals';
import { Text } from 'react-native';
import type { ReactElement } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import {
  fireEvent,
  render as rtlRender,
  screen,
} from '@testing-library/react-native';

import { LiquidTabBar, type LiquidTabBarItem } from '../index';

const Root = ({ children }: { children: ReactElement }) => (
  <GestureHandlerRootView>{children}</GestureHandlerRootView>
);
const render = (ui: ReactElement) => rtlRender(ui, { wrapper: Root });

const icon = (char: string) => () => <Text>{char}</Text>;

function makeItems(onPress = jest.fn()): LiquidTabBarItem[] {
  return [
    { key: 'home', label: 'Home', icon: icon('H'), onPress },
    { key: 'chats', label: 'Chats', icon: icon('C'), badge: 4 },
    { key: 'me', label: 'Me', icon: <Text>M</Text>, badge: true },
  ];
}

describe('LiquidTabBar', () => {
  it('renders one tab per item and labels only the focused one', async () => {
    await render(<LiquidTabBar items={makeItems()} />);
    expect(screen.getAllByRole('tab')).toHaveLength(3);
    expect(screen.getByText('Home')).toBeTruthy();
    expect(screen.queryByText('Chats')).toBeNull();
    expect(screen.getByText('4')).toBeTruthy();
  });

  it('shows every label with showLabels="always"', async () => {
    await render(<LiquidTabBar items={makeItems()} showLabels="always" />);
    expect(screen.getByText('Chats')).toBeTruthy();
    expect(screen.getByText('Me')).toBeTruthy();
  });

  it('calls item onPress and onIndexChange, and tracks focus when uncontrolled', async () => {
    const onIndexChange = jest.fn();
    const onHome = jest.fn();
    await render(
      <LiquidTabBar items={makeItems(onHome)} onIndexChange={onIndexChange} />
    );

    await fireEvent.press(screen.getByLabelText('Chats'));
    expect(onIndexChange).toHaveBeenCalledWith(
      1,
      expect.objectContaining({ key: 'chats' })
    );
    expect(screen.getByText('Chats')).toBeTruthy();

    await fireEvent.press(screen.getByLabelText('Home'));
    expect(onHome).toHaveBeenCalledTimes(1);
  });

  it('does not move focus by itself when controlled', async () => {
    await render(<LiquidTabBar items={makeItems()} activeIndex={0} />);
    await fireEvent.press(screen.getByLabelText('Chats'));
    expect(screen.queryByText('Chats')).toBeNull();
  });

  it('renders the action button only when provided, with a custom icon', async () => {
    const { rerender } = await render(<LiquidTabBar items={makeItems()} />);
    expect(screen.queryByRole('button')).toBeNull();

    const onPress = jest.fn();
    await rerender(
      <LiquidTabBar
        items={makeItems()}
        actionButton={{
          onPress,
          accessibilityLabel: 'Create',
          icon: ({ size }) => <Text>{`plus-${size}`}</Text>,
        }}
      />
    );
    expect(screen.getByText(/^plus-/)).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('Create'));
    expect(onPress).toHaveBeenCalledTimes(1);
  });
});
