// babel.config.js
module.exports = function (api) {
  api.cache(true);
  return {
    presets: ["babel-preset-expo"],
    plugins: [
      // Required for react-native-reanimated
      // NOTE: This must be the LAST plugin in the array.
      "react-native-reanimated/plugin",
    ],
  };
};
