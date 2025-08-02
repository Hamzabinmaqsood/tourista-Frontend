import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, Button } from 'react-native';
import { useLocalSearchParams, Stack, useRouter } from 'expo-router';
import api from '../../../src/services/api';
import { COLORS } from '../../../constants/theme';

const ItineraryDayItem = ({ item }) => (
  <View style={styles.dayItem}>
    <Text style={styles.itemTitle}>{item.destination.name}</Text>
    <Text style={styles.itemLocation}>{item.destination.city}</Text>
  </View>
);

const ItineraryDay = ({ dayNumber, items }) => (
  <View style={styles.dayContainer}>
    <Text style={styles.dayHeader}>Day {dayNumber}</Text>
    {items.map(item => <ItineraryDayItem key={item.id} item={item} />)}
  </View>
);

export default function ItineraryDetailScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const [itinerary, setItinerary] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const groupedItems = itinerary?.items.reduce((acc, item) => {
    const day = item.day_number;
    if (!acc[day]) acc[day] = [];
    acc[day].push(item);
    return acc;
  }, {});

  useEffect(() => {
    if (!id) return;
    const fetchItineraryDetail = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const response = await api.get(`/api/planner/itineraries/${id}/`);
        setItinerary(response.data);
      } catch (error) {
        setError("Failed to load itinerary. Please try again later.");
        console.error(error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchItineraryDetail();
  }, [id]);

  if (isLoading) {
    return <ActivityIndicator size="large" color={COLORS.primary} style={{ flex: 1 }} />;
  }

  if (error) {
    return <Text style={styles.errorText}>{error}</Text>;
  }

  if (!itinerary) {
    return <Text>Could not load itinerary.</Text>;
  }

  return (
    <ScrollView style={styles.container}>
      <Stack.Screen options={{ title: itinerary.name }} />
      {itinerary.items && itinerary.items.length >= 2 && (
        <View style={styles.mapButtonContainer}>
          <Button title="View Trip on Map" onPress={() => router.push({ pathname: '/map', params: { itineraryId: id } })} color={COLORS.primary} />
        </View>
      )}
      {groupedItems && Object.keys(groupedItems).length > 0 ? (
        Object.keys(groupedItems).map(day => (
          <ItineraryDay key={day} dayNumber={day} items={groupedItems[day]} />
        ))
      ) : (
        <Text style={styles.emptyText}>No itinerary items found.</Text>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  emptyText: { textAlign: 'center', marginTop: 50, fontSize: 16, color: COLORS.textSecondary },
  dayContainer: { marginHorizontal: 15, marginVertical: 10, backgroundColor: COLORS.card, borderRadius: 12, padding: 20 },
  dayHeader: { fontSize: 22, fontWeight: 'bold', color: COLORS.text, marginBottom: 15, borderBottomWidth: 1, borderBottomColor: '#eee', paddingBottom: 10 },
  dayItem: { marginBottom: 15 },
  itemTitle: { fontSize: 16, fontWeight: 'bold', color: COLORS.text },
  itemLocation: { fontSize: 14, color: COLORS.textSecondary },
  mapButtonContainer: {
    margin: 15,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
});