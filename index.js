/**
 * Module: index.js
 *
 * Registers the root React Native component with Expo.
 * Keeping this entrypoint minimal makes native, web and Expo Go start identically.
 */
import { registerRootComponent } from 'expo';

import App from './App';

// registerRootComponent calls AppRegistry.registerComponent('main', () => App);
// It also ensures that whether you load the app in Expo Go or in a native build,
// the environment is set up appropriately
registerRootComponent(App);
