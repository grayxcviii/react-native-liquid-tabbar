export default {
  overrides: [
    {
      exclude: /\/node_modules\//,
      presets: ['module:react-native-builder-bob/babel-preset'],
    },
    {
      include: /\/node_modules\//,
      presets: ['module:@react-native/babel-preset'],
    },
  ],
  env: {
    // The published build ships plain source for the app's own worklets
    // plugin to transform; only Jest needs it applied here.
    test: {
      plugins: ['react-native-worklets/plugin'],
    },
  },
};
