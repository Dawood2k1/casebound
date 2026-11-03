/**
 * Module: src/navigation/AppNavigator.js
 *
 * Defines the application stack and the single registered courtroom route.
 * Case identity travels through route parameters instead of case-specific screens.
 */
import { DarkTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { AboutScreen } from '../screens/AboutScreen';
import { CaseLibraryScreen } from '../screens/CaseLibraryScreen';
import { HomeScreen } from '../screens/HomeScreen';
import { HowToPlayScreen } from '../screens/HowToPlayScreen';
import { SaveAndSyncScreen } from '../screens/SaveAndSyncScreen';
import { colors } from '../theme';

const { CourtroomCaseScreen } = require('../courtroom/CourtroomCaseScreen');

const Stack = createNativeStackNavigator();

export const navigationTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    primary: colors.accent,
    background: colors.background,
    card: colors.surface,
    text: colors.text,
    border: colors.border,
    notification: colors.danger,
  },
};

export function AppNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.background },
        headerTintColor: colors.text,
        headerShadowVisible: false,
        headerBackButtonDisplayMode: 'minimal',
        contentStyle: { backgroundColor: colors.background },
        animation: 'slide_from_right',
      }}
    >
      <Stack.Screen
        name="Home"
        component={HomeScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="CaseLibrary"
        component={CaseLibraryScreen}
        options={{ title: 'Case files' }}
      />
      <Stack.Screen
        name="HowToPlay"
        component={HowToPlayScreen}
        options={{ title: 'How to play' }}
      />
      <Stack.Screen
        name="SaveAndSync"
        component={SaveAndSyncScreen}
        options={{ title: 'Save & sync' }}
      />
      <Stack.Screen
        name="About"
        component={AboutScreen}
        options={{ title: 'About' }}
      />
      <Stack.Screen
        name="CourtroomCase"
        component={CourtroomCaseScreen}
        options={{
          headerShown: false,
          gestureEnabled: false,
          animation: 'fade',
        }}
      />
    </Stack.Navigator>
  );
}
