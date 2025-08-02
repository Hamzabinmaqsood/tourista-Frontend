// In app/(app)/home/index.js
import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator } from 'react-native';
import { useFocusEffect } from 'expo-router'; // Import the correct hook
import api from '../../../src/services/api';
import { COLORS } from '../../../constants/theme';

const DestinationCard = ({ item }) => (
  <View style={styles.card}>
    <Text style={styles.cardTitle}>{item.name}</Text>
    <Text style={styles.cardSubtitle}>{item.city}, {item.country}</Text>
    <Text style={styles.cardDescription}>{item.description}</Text>
  </View>
);

export default function HomeScreen() {
  const [recommendations, setRecommendations] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // THIS IS THE FIX: useFocusEffect will run every time the tab is selected.
  useFocusEffect(
    useCallback(() => {
      const fetchRecommendations = async () => {
        setIsLoading(true); // Show loader on every fetch
        try {
          const response = await api.get('/api/planner/recommendations/');
          setRecommendations(response.data);
        } catch (error) {
          console.error("Failed to fetch recommendations:", error);
        } finally {
          setIsLoading(false);
        }
      };
      fetchRecommendations();
    }, [])
  );

  return (
    <View style={styles.container}>
      <Text style={styles.headerSubtitle}>AI-powered suggestions</Text>
      {isLoading ? (
        <ActivityIndicator size="large" color={COLORS.primary} />
      ) : (
        <FlatList
          data={recommendations}
          renderItem={({ item }) => <DestinationCard item={item} />}
          keyExtractor={(item) => item.id.toString()}
          ListEmptyComponent={<Text>No recommendations found.</Text>}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 15, backgroundColor: COLORS.background },
  headerSubtitle: { fontSize: 18, color: COLORS.textSecondary, marginBottom: 20 },
  card: { backgroundColor: COLORS.card, borderRadius: 12, padding: 20, marginBottom: 15, elevation: 3 },
  cardTitle: { fontSize: 20, fontWeight: 'bold', color: COLORS.text },
  cardSubtitle: { fontSize: 14, color: COLORS.textSecondary, marginTop: 2 },
  cardDescription: { fontSize: 14, color: '#4A5B6A', marginTop: 10, lineHeight: 20 },
  emptyText: { textAlign: 'center', color: COLORS.textSecondary, marginTop: 40 },
});