import { Tabs } from 'expo-router';
import React from 'react';
import { StyleSheet, View } from 'react-native';

import { HapticTab } from '@/components/haptic-tab';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export default function TabLayout() {
  const colorScheme = useColorScheme();
  const activeColor = Colors[colorScheme ?? 'light'].tint;

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: activeColor,
        tabBarInactiveTintColor: '#888',
        headerShown: false,
        tabBarButton: HapticTab,
        tabBarStyle: styles.tabBar,
        tabBarLabelStyle: styles.tabLabel,
      }}>
      
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color, focused }) => (
            <IconSymbol 
              name={focused ? "house.fill" : "house"} 
              size={24} 
              color={color} 
            />
          ),
        }}
      />

      <Tabs.Screen
        name="newnote"
        options={{
          title: 'New Note',
          tabBarIcon: ({ color, focused }) => (
            <IconSymbol 
              name={focused ? "pin.fill" : "pin"} 
              size={24}
              color={color} 
            />
          ),
        }}
      />

    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    position: 'fixed',
    bottom: 20,
    right: 20,
    left: 20,
    height: 72,
    borderRadius: 16,
    backgroundColor: '#202020',
    elevation: 4, 
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    paddingBottom: 8,  // Adjust spacing for labels
    paddingTop: 8,
    borderWidth: 2,
    borderColor: '#404040',
  },
  tabLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
});