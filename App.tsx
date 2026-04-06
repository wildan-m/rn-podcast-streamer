import React, { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { View, StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { HomeScreen } from './src/screens/HomeScreen';
import { PlayerScreen } from './src/screens/PlayerScreen';
import { LibraryScreen } from './src/screens/LibraryScreen';
import { MiniPlayer } from './src/components/MiniPlayer';
import { audioService } from './src/services/AudioService';

const Tab = createBottomTabNavigator();

const navigationTheme = {
  dark: true,
  colors: {
    primary: '#58A6FF',
    background: '#0D1117',
    card: '#161B22',
    text: '#E6EDF3',
    border: '#30363D',
    notification: '#58A6FF',
  },
};

export default function App() {
  useEffect(() => {
    audioService.initialize().catch((err) =>
      console.error('[App] Failed to initialize audio service:', err)
    );

    return () => {
      audioService.destroy();
    };
  }, []);

  return (
    <NavigationContainer theme={navigationTheme}>
      <View style={styles.root}>
        <StatusBar style="light" />
        <Tab.Navigator
          screenOptions={{
            headerStyle: { backgroundColor: '#161B22' },
            headerTintColor: '#E6EDF3',
            tabBarStyle: {
              backgroundColor: '#161B22',
              borderTopColor: '#30363D',
            },
            tabBarActiveTintColor: '#58A6FF',
            tabBarInactiveTintColor: '#7D8590',
          }}
        >
          <Tab.Screen
            name="Home"
            component={HomeScreen}
            options={{
              title: 'Discover',
              tabBarLabel: 'Discover',
            }}
          />
          <Tab.Screen
            name="Player"
            component={PlayerScreen}
            options={{
              title: 'Now Playing',
              tabBarLabel: 'Playing',
            }}
          />
          <Tab.Screen
            name="Library"
            component={LibraryScreen}
            options={{
              title: 'Library',
              tabBarLabel: 'Library',
            }}
          />
        </Tab.Navigator>
        <MiniPlayer
          onPress={() => {
            /* navigation to player handled by tab press */
          }}
        />
      </View>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#0D1117',
  },
});
