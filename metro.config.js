const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Add support for .glb and .gltf files so they can be bundled as assets
config.resolver.assetExts.push('glb', 'gltf');

module.exports = config;
