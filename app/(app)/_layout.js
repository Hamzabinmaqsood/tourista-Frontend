// In app/(app)/_layout.js (FINAL, DEFINITIVE, CORRECTED VERSION)
import React from 'react';
import { Redirect, Tabs } from 'expo-router';
import { useAuth } from '../../context/AuthContext';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../../constants/theme';
import { TouchableOpacity } from 'react-native';

export default function AppLayout() {
  const { authState, logout } = useAuth();

  if (!authState.authenticated) {
    return <Redirect href="/login" />;
  }

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.textSecondary,
        headerStyle: { backgroundColor: COLORS.card },
        headerTitleStyle: { fontWeight: 'bold' },
      }}
    >
      {/* --- VISIBLE TABS --- */}
      {/* THIS IS THE FIX: We use the full file path for the 'name' property. */}
      <Tabs.Screen
        name="home/index" // Points to app/(app)/home/index.js
        options={{
          title: 'For You',
          tabBarIcon: ({ color, size }) => <Ionicons name="home-outline" size={size} color={color} />,
          headerRight: () => (
            <TouchableOpacity onPress={logout} style={{ marginRight: 15 }}>
              <Ionicons name="log-out-outline" size={28} color={COLORS.primary} />
            </TouchableOpacity>
          ),
        }}
      />
      <Tabs.Screen
        name="explore/index" // Points to app/(app)/explore/index.js
        options={{
          title: 'Explore',
          tabBarIcon: ({ color, size }) => <Ionicons name="search-outline" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="trips/index" // Points to app/(app)/trips/index.js
        options={{
          title: 'My Trips',
          tabBarIcon: ({ color, size }) => <Ionicons name="map-outline" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="translator/index" // Points to app/(app)/translator/index.js
        options={{
          title: 'Translate',
          tabBarIcon: ({ color, size }) => <Ionicons name="mic-outline" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="profile/index" // Points to app/(app)/profile/index.js
        options={{
          title: 'Profile',
          headerShown: false, // Profile screen has a custom header
          tabBarIcon: ({ color, size }) => <Ionicons name="person-circle-outline" size={size} color={color} />,
        }}
      />
      

      {/* --- HIDDEN SCREENS --- */}
      <Tabs.Screen
        name="explore/services/[id]" // Full path to the detail screen
        options={{ title: 'Service Details', href: null, tabBarStyle: { display: 'none' } }}
      />
      <Tabs.Screen
        name="trips/[id]" // Full path to the detail screen
        options={{ title: 'Trip Details', href: null, tabBarStyle: { display: 'none' } }}
      />
      <Tabs.Screen
        name="profile/edit" // Full path to the edit screen
        options={{ title: 'Edit Profile', href: null, presentation: 'modal', tabBarStyle: { display: 'none' } }}
      />
      <Tabs.Screen
        name="trips/map" // Full path to the map screen
        options={{ title: 'Optimized Route', href: null, tabBarStyle: { display: 'none' } }}
      />
    </Tabs>
  );
}