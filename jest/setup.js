/* global jest */
require('react-native-gesture-handler/jestSetup');
// Gesture Handler binds to the Worklets UI runtime, which Jest doesn't have.
jest.mock(
  'react-native-gesture-handler/lib/module/handlers/gestures/installUIRuntimeBindings',
  () => ({ installUIRuntimeBindings: jest.fn() })
);
jest.mock(
  'react-native-safe-area-context',
  () => require('react-native-safe-area-context/jest/mock').default
);
jest.mock('@callstack/liquid-glass', () => {
  const { View } = require('react-native');
  return {
    isLiquidGlassSupported: false,
    LiquidGlassView: View,
    LiquidGlassContainerView: View,
  };
});
