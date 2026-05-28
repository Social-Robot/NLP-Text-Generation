import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import HomeScreen from './src/screens/HomeScreen';
import ThemeScreen from './src/screens/ThemeScreen';
import IdeaScreen from './src/screens/IdeaScreen';
import CoachScreen from './src/screens/CoachScreen';
import SettingsScreen from './src/screens/SettingsScreen';

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <Stack.Navigator
          screenOptions={{
            headerStyle: { backgroundColor: '#1A1A2E' },
            headerTintColor: '#fff',
            headerTitleStyle: { fontWeight: '700' },
          }}
        >
          <Stack.Screen name="Home" component={HomeScreen} options={{ title: 'Startup Coach' }} />
          <Stack.Screen name="Theme" component={ThemeScreen} />
          <Stack.Screen
            name="Idea"
            component={IdeaScreen}
            options={({ route }) => ({ title: route.params?.idea?.id ? 'Edit Idea' : 'New Idea' })}
          />
          <Stack.Screen name="Coach" component={CoachScreen} options={{ title: 'Claude Coach' }} />
          <Stack.Screen name="Settings" component={SettingsScreen} options={{ title: 'Settings' }} />
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
