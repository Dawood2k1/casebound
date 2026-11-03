/**
 * Module: App.js
 *
 * Composes the application-wide providers and navigation container.
 * Gameplay services belong here only when every screen needs the same instance.
 */
import { NavigationContainer } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { CaseboundCloudProvider } from './src/cloud/CaseboundCloud';
import { AppNavigator, navigationTheme } from './src/navigation/AppNavigator';

export default function App() {
  return (
    <SafeAreaProvider>
      <CaseboundCloudProvider>
        <NavigationContainer theme={navigationTheme}>
          <StatusBar style="light" />
          <AppNavigator />
        </NavigationContainer>
      </CaseboundCloudProvider>
    </SafeAreaProvider>
  );
}
