// In app/(app)/explore/services/[id].js
import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, TouchableOpacity, Alert, Platform } from 'react-native';
import { useLocalSearchParams, Stack, useRouter } from 'expo-router';
import api from '../../../../src/services/api';
import { COLORS } from '../../../../constants/theme';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';

const InfoRow = ({ icon, label, value, onPress }) => (
  <TouchableOpacity onPress={onPress} disabled={!onPress} style={styles.infoRow}>
    <Ionicons name={icon} size={24} color={COLORS.secondary} style={styles.icon} />
    <View>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  </TouchableOpacity>
);

export default function ServiceDetailScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const [service, setService] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  
  // State for the date picker
  const [date, setDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);

  useEffect(() => {
    if (!id) return;
    const fetchServiceDetail = async () => {
      try {
        const response = await api.get(`/api/vendors/services/detail/${id}/`);
        setService(response.data);
      } catch (error) {
        console.error("Failed to fetch service details:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchServiceDetail();
  }, [id]); 

  const onDateChange = (event, selectedDate) => {
    setShowDatePicker(Platform.OS === 'ios'); // On iOS, we need to manage closing it
    if (selectedDate) {
      setDate(selectedDate);
    }
  };

  const handleBooking = async () => {
    setIsLoading(true);
    try {
      // Format the date to YYYY-MM-DD for the Django backend
      const formattedDate = date.toISOString().split('T')[0];
      
      await api.post('/api/vendors/bookings/', {
        service_id: service.id,
        service_start_date: formattedDate,
      });

      Alert.alert(
        'Booking Successful!',
        'Your booking has been confirmed.',
        [{ text: 'OK', onPress: () => router.push('/trips') }] // Navigate to My Trips screen
      );
    } catch (error) {
      console.error("Booking failed:", error.response?.data || error);
      Alert.alert('Booking Failed', 'This service could not be booked. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading || !service) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  // The main return is now correctly inside the function scope.
  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title: service.name }} />
      <ScrollView>
        <View style={styles.header}>
          <Text style={styles.title}>{service.name}</Text>
          <Text style={styles.vendor}>by {service.vendor.business_name}</Text>
        </View>
        <View style={styles.detailsContainer}>
          <InfoRow icon="information-circle-outline" label="Description" value={service.description} />
          <InfoRow icon="location-outline" label="City" value={service.city} />
          <InfoRow icon="pricetag-outline" label="Price" value={`Rs ${service.price} / ${service.price_per}`} />
          <InfoRow 
            icon="calendar-outline" 
            label="Select Date" 
            value={date.toLocaleDateString()}
            onPress={() => setShowDatePicker(true)}
          />
        </View>
        {showDatePicker && ( <DateTimePicker /* ... */ /> )}
      </ScrollView>
      <View style={styles.footer}>
        <TouchableOpacity style={styles.bookButton} onPress={handleBooking} disabled={isLoading}>
          {isLoading ? <ActivityIndicator color="#fff" /> : <Text style={styles.bookButtonText}>Book Now</Text>}
        </TouchableOpacity>
      </View>
    </View>
  );
} 

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  errorText: { textAlign: 'center', marginTop: 50, color: COLORS.error },
  header: { padding: 20, backgroundColor: COLORS.card, borderBottomWidth: 1, borderBottomColor: '#eee' },
  title: { fontSize: 28, fontWeight: 'bold', color: COLORS.text },
  vendor: { fontSize: 16, color: COLORS.textSecondary, marginTop: 5 },
  detailsContainer: { marginTop: 10 },
  infoRow: { flexDirection: 'row', alignItems: 'flex-start', padding: 20, backgroundColor: COLORS.card, borderBottomWidth: 1, borderBottomColor: '#eee' },
  icon: { marginRight: 20, marginTop: 2 },
  label: { fontSize: 14, color: COLORS.textSecondary, marginBottom: 4 },
  value: { fontSize: 16, fontWeight: '500', color: COLORS.text },
  footer: { padding: 20, borderTopWidth: 1, borderTopColor: '#eee', backgroundColor: COLORS.card },
  bookButton: { backgroundColor: COLORS.primary, padding: 15, borderRadius: 10, alignItems: 'center' },
  bookButtonText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
});