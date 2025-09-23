// metro.config.js

// Learn more https://docs.expo.dev/guides/customizing-metro
const { getDefaultConfig } = require('expo/metro-config');

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname);

// --- SVG Configuration Start ---
// This section enables the transformer for SVG files

// 1. Enable the `react-native-svg-transformer`
config.transformer.babelTransformerPath = require.resolve('react-native-svg-transformer');

// 2. Tell Metro bundler that SVGs are not typical image assets
config.resolver.assetExts = config.resolver.assetExts.filter((ext) => ext !== 'svg');

// 3. Tell Metro bundler to treat SVGs as source code files that can be imported
config.resolver.sourceExts = [...config.resolver.sourceExts, 'svg'];

// --- SVG Configuration End ---

module.exports = config;