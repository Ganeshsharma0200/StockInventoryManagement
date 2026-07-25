const { getDefaultConfig } = require("expo/metro-config");
const { withNativeWind } = require("nativewind/metro");

const config = getDefaultConfig(__dirname);

// Configure resolver to handle all file types
config.resolver.sourceExts = [...config.resolver.sourceExts, "css", "cjs"];
config.resolver.assetExts = config.resolver.assetExts.filter((ext) => ext !== "css");

module.exports = withNativeWind(config, {
  input: "./global.css",
  forceWriteFileSystem: true,
});
