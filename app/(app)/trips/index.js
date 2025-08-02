import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator, TouchableOpacity } from 'react-native';
import api from '../../../src/services/api';
import { COLORS } from '../../../constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useFocusEffect } from 'expo-router';

const ItineraryCard = ({ item, onPress }) => (
  <TouchableOpacity style={styles.card} onPress={onPress}>
    <View>
      <Text style={styles.cardTitle}>{item.name}</Text>
      <Text style={styles.cardDates}>
        {new Date(item.start_date).toLocaleDateString()} - {new Date(item.end_date).toLocaleDateString()}
      </Text>
    </View>
    <Ionicons name="chevron-forward" size={24} color="#C4C4C4" />
  </TouchableOpacity>
);

// NEW: Reusable card for Bookings
const BookingCard = ({ item }) => (
  <View style={styles.card}>
    <View>
      <Text style={styles.cardTitle}>{item.service.name}</Text>
      <Text style={styles.cardDates}>Booked for: {new Date(item.service_start_date).toLocaleDateString()}</Text>
      <Text style={styles.bookingStatus}>{item.status}</Text>
    </View>
    <Ionicons name="receipt-outline" size={24} color={COLORS.secondary} />
  </View>
);
export default function TripsScreen() {
  const router = useRouter();
  const [itineraries, setItineraries] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('itineraries');
const [bookings, setBookings] = useState([]);


  // THIS IS THE FIX: useFocusEffect will run every time the tab is selected.

  // THIS IS THE FIX: Using useFocusEffect to fetch fresh data every time the tab is selected.
  useFocusEffect(
    useCallback(() => {
      const fetchData = async () => {
        setIsLoading(true);
        try {
          // Fetch both sets of data in parallel for better performance
          const [itinerariesRes, bookingsRes] = await Promise.all([
            api.get('/api/planner/itineraries/'),
            api.get('/api/vendors/bookings/')
          ]);
          setItineraries(itinerariesRes.data);
          setBookings(bookingsRes.data);
        } catch (error) {
          console.error("Failed to fetch travel data:", error);
        } finally {
          setIsLoading(false);
        }
      };
      
      fetchData();
    }, []) // The empty dependency array ensures this runs on focus
  );

  
  const renderContent = () => {
    if (isLoading) {
      return <ActivityIndicator size="large" color={COLORS.primary} style={{ marginTop: 50 }} />;
    }
    
    // Check which tab is active and render the correct list
    if (activeTab === 'itineraries') {
      return (
        <FlatList
          data={itineraries}
          renderItem={({ item }) => <ItineraryCard item={item} onPress={() => router.push(`/trips/${item.id}`)} />}
          keyExtractor={(item) => `itinerary-${item.id}`}
          ListEmptyComponent={ <Text style={styles.emptyText}>No trips planned yet.</Text> }
        />
      );
    } else { // activeTab === 'bookings'
      return (
        <FlatList
          data={bookings}
          renderItem={({ item }) => <BookingCard item={item} />}
          keyExtractor={(item) => `booking-${item.id.toString()}`}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
                <Ionicons name="receipt-outline" size={60} color="#AEB8C4" />
                <Text style={styles.emptyTitle}>No Bookings Yet</Text>
                <Text style={styles.emptySubtitle}>Services you book will appear here.</Text>
            </View>
          }
        />
      );
    }
  };

  // This is the corrected return statement that calls the function
  return (
    <View style={styles.container}>
      <Text style={styles.headerTitle}>My Travel</Text>
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'itineraries' && styles.activeTab]}
          onPress={() => setActiveTab('itineraries')}
        >
          <Text style={[styles.tabText, activeTab === 'itineraries' && styles.activeTabText]}>Itineraries</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'bookings' && styles.activeTab]}
          onPress={() => setActiveTab('bookings')}
        >
          <Text style={[styles.tabText, activeTab === 'bookings' && styles.activeTabText]}>Bookings</Text>
        </TouchableOpacity>
      </View>
      {renderContent()}
    </View>
  );}
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background, paddingHorizontal: 20 },
  center: { justifyContent: 'center', alignItems: 'center' },
  headerTitle: { fontSize: 32, fontWeight: 'bold', color: COLORS.text, paddingTop: 50, paddingBottom: 20 },
  card: { backgroundColor: COLORS.card, borderRadius: 12, paddingVertical: 20, paddingHorizontal: 25, marginBottom: 15, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', elevation: 3 },
  cardTitle: { fontSize: 18, fontWeight: '600', color: COLORS.text },
  cardDates: { fontSize: 14, color: COLORS.textSecondary, marginTop: 4 },
  tabContainer: { flexDirection: 'row', backgroundColor: '#e0e0e0', borderRadius: 10, marginBottom: 20 },
  tab: { flex: 1, paddingVertical: 12, borderRadius: 10 },
  activeTab: { backgroundColor: COLORS.card, elevation: 2, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 3 },
  tabText: { textAlign: 'center', fontSize: 16, fontWeight: '600', color: COLORS.textSecondary },
  activeTabText: { color: COLORS.primary },
  bookingStatus: { position: 'absolute', top: 10, right: 10, backgroundColor: '#ffc107', color: '#fff', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6, fontSize: 10, fontWeight: 'bold', overflow: 'hidden' },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', marginTop: 100 },
  emptyTitle: { fontSize: 22, fontWeight: 'bold', color: COLORS.text, marginTop: 20 },
  emptySubtitle: { fontSize: 16, color: COLORS.textSecondary, marginTop: 10 },

});