// In app/(app)/profile/favorites.js
import React from 'react';
import { View, Text } from 'react-native';
export default function FavoritesScreen() {
  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <Text style={{ fontSize: 24 }}>My Favorites</Text>
    </View>
  );
}