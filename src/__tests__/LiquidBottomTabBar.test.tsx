import { expect, it, jest } from '@jest/globals';
import { Text } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { fireEvent, render, screen } from '@testing-library/react-native';

import { LiquidBottomTabBar, type LiquidBottomTabBarProps } from '../index';

function makeProps(defaultPrevented = false) {
  const routes = [
    { key: 'home-1', name: 'Home', params: undefined },
    { key: 'chats-1', name: 'Chats', params: { id: 1 } },
  ];
  const emit = jest.fn(() => ({ defaultPrevented }));
  const navigate = jest.fn();
  const props = {
    state: { index: 0, routes },
    descriptors: {
      'home-1': {
        options: {
          title: 'Home',
          tabBarIcon: ({ color }: { color: string }) => (
            <Text>{`home-${color}`}</Text>
          ),
        },
      },
      'chats-1': { options: { tabBarLabel: 'Messages', tabBarBadge: 2 } },
    },
    navigation: { emit, navigate },
    insets: { top: 0, right: 0, bottom: 0, left: 0 },
  } as unknown as LiquidBottomTabBarProps;
  return { props, emit, navigate };
}

it('maps screen options and navigates on tabPress', async () => {
  const { props, emit, navigate } = makeProps();
  await render(
    <GestureHandlerRootView>
      <LiquidBottomTabBar {...props} />
    </GestureHandlerRootView>
  );

  expect(screen.getByText('home-#FF5A36')).toBeTruthy();
  expect(screen.getByText('2')).toBeTruthy();

  await fireEvent.press(screen.getByLabelText('Messages'));
  expect(emit).toHaveBeenCalledWith({
    type: 'tabPress',
    target: 'chats-1',
    canPreventDefault: true,
  });
  expect(navigate).toHaveBeenCalledWith('Chats', { id: 1 });
});

it('respects a prevented tabPress', async () => {
  const { props, navigate } = makeProps(true);
  await render(
    <GestureHandlerRootView>
      <LiquidBottomTabBar {...props} />
    </GestureHandlerRootView>
  );
  await fireEvent.press(screen.getByLabelText('Messages'));
  expect(navigate).not.toHaveBeenCalled();
});
