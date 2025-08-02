// In app/(app)/profile/index.js
import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, TouchableOpacity, Image, Alert, ImageBackground } from 'react-native';
import { useAuth } from '../../../context/AuthContext';
import api from '../../../src/services/api';
import { COLORS } from '../../../constants/theme';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useFocusEffect, useRouter } from 'expo-router';

// Reusable component for the quick action buttons
const ActionButton = ({ icon, label, onPress, tooltip }) => (
  <TouchableOpacity style={styles.actionButton} onPress={onPress} onLongPress={() => Alert.alert(label, tooltip)}>
    <Ionicons name={icon} size={28} color={COLORS.primary} />
    <Text style={styles.actionLabel}>{label}</Text>
  </TouchableOpacity>
);

// Reusable component for the preference cards
const PreferenceCard = ({ icon, value }) => (
  <View style={styles.preferenceCard}>
    <Ionicons name={icon} size={24} color={COLORS.secondary} />
    <Text style={styles.preferenceText}>{value}</Text>
  </View>
);

export default function ProfileScreen() {
  const { logout } = useAuth();
  const router = useRouter();
  const [profile, setProfile] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchProfile = async () => {
    try {
      const response = await api.get('/api/auth/profile/');
      setProfile(response.data);
    } catch (error) { console.error("Failed to fetch profile:", error); } 
    finally { setIsLoading(false); }
  };

  // useFocusEffect will refetch the data every time the user comes back to this screen
  useFocusEffect(useCallback(() => {
    fetchProfile();
  }, []));

  const handleLogout = () => {
    // 7. Add confirmation modal before logout
    Alert.alert("Log Out", "Are you sure you want to log out?", [
      { text: "Cancel", style: "cancel" },
      { text: "Log Out", style: "destructive", onPress: logout }
    ]);
  };

  const handleAvatarChange = async () => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (permissionResult.granted === false) {
      Alert.alert("Permission Required", "Permission to access camera roll is required to change your avatar.");
      return;
    }
    const pickerResult = await ImagePicker.launchImageLibraryAsync({ allowsEditing: true, aspect: [1, 1], quality: 0.5 });
    if (pickerResult.canceled) return;
    
    const uri = pickerResult.assets[0].uri;
    const filename = uri.split('/').pop();
    const type = `image/${filename.split('.').pop()}`;
    const formData = new FormData();
    formData.append('profile.avatar', { uri, name: filename, type });
    
    try {
      setIsLoading(true);
      const response = await api.patch('/api/auth/profile/', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      setProfile(response.data);
    } catch (error) {
      console.error("Avatar upload failed:", error.response?.data || error);
      Alert.alert("Upload Failed", "Could not update profile picture.");
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) return <ActivityIndicator size="large" color={COLORS.primary} style={{ flex: 1 }} />;
  if (!profile) return <Text style={styles.errorText}>Could not load profile.</Text>;

  return (
    <ScrollView style={styles.container}>
      {/* 1. Header with Blurred Background */}
      <ImageBackground 
        source={{ uri: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?q=80&w=2070' }} 
        style={styles.header}
        blurRadius={10}
      >
        <View style={styles.headerOverlay} />
        <TouchableOpacity style={styles.avatarContainer} onPress={handleAvatarChange}>
          <Image 
            source={profile.profile.avatar ? { uri: profile.profile.avatar } : require('../../../assets/images/default-avatar.png')} 
            style={styles.avatar} 
          />
          <View style={styles.cameraIconContainer}>
            <Ionicons name="camera-outline" size={20} color="#fff" />
          </View>
        </TouchableOpacity>
      </ImageBackground>

      <View style={styles.userInfo}>    
<Text style={styles.bio}>{profile.profile.bio || "No bio yet. Tap 'Edit Profile' to add one."}</Text>
      </View>
      
      {/* 3. Travel Stats */}
      <View style={styles.statsContainer}>
        <View style={styles.statItem}>
          <Ionicons name="airplane" size={20} color={COLORS.primary} />
          <Text style={styles.statText}>5 Trips Completed</Text>
        </View>
        <View style={styles.statItem}>
          <Ionicons name="globe" size={20} color={COLORS.primary} />
          <Text style={styles.statText}>3 Countries Visited</Text>
        </View>
      </View>

      <View style={styles.actionsContainer}>
        <ActionButton icon="pencil-outline" label="Edit Profile" tooltip="Change your travel style and budget" onPress={() => router.push({ pathname: '/profile/edit', params: { initialProfile: JSON.stringify(profile) }})} />
        <ActionButton icon="briefcase-outline" label="Bookings" tooltip="View your past service bookings" onPress={() => router.push('/trips')} />
        <ActionButton icon="heart-outline" label="Favorites" tooltip="See your saved destinations and services" onPress={() => alert("Favorites screen coming soon!")} />
      </View>

      {/* 5. Travel Preferences as Cards */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>My Travel Style</Text>
        <View style={styles.preferencesRow}>
          <PreferenceCard icon="compass-outline" value={profile.profile.travel_style || 'Not set'} />
          <PreferenceCard icon="wallet-outline" value={profile.profile.budget ? `Rs ${profile.profile.budget}` : 'Not set'} />
          <PreferenceCard icon="language-outline" value={profile.profile.preferred_languages || 'Not set'} />
        </View>
      </View>
      
      <TouchableOpacity style={styles.settingsRow} onPress={handleLogout}>
        <Ionicons name="log-out-outline" size={24} color={COLORS.error} />
        <Text style={[styles.settingsText, { color: COLORS.error }]}>Log Out</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  errorText: { textAlign: 'center', marginTop: '50%', color: COLORS.error },
  // Header styles
  header: { height: 180, justifyContent: 'flex-end', alignItems: 'center' },
  headerOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.4)' },
  avatarContainer: { position: 'absolute', bottom: -50 },
  avatar: { width: 100, height: 100, borderRadius: 50, borderWidth: 4, borderColor: COLORS.card },
  cameraIconContainer: { position: 'absolute', bottom: 0, right: 0, backgroundColor: COLORS.primary, padding: 8, borderRadius: 15 },
  // User Info
  userInfo: { alignItems: 'center', marginTop: 60, marginBottom: 10, paddingHorizontal: 20 },
  username: { fontSize: 24, fontWeight: 'bold', color: COLORS.text },
  bio: { fontSize: 14, color: COLORS.textSecondary, fontStyle: 'italic', marginTop: 8 },
  // Stats
  statsContainer: { flexDirection: 'row', justifyContent: 'center', marginBottom: 20 },
  statItem: { flexDirection: 'row', alignItems: 'center', marginHorizontal: 15 },
  statText: { marginLeft: 5, color: COLORS.primary, fontWeight: '600' },
  // Actions
  actionsContainer: { flexDirection: 'row', justifyContent: 'space-around', marginHorizontal: 20, marginBottom: 20 },
  actionButton: { alignItems: 'center', flex: 1 },
  actionLabel: { marginTop: 5, color: COLORS.primary, fontSize: 12 },
  // Card
  card: { backgroundColor: COLORS.card, marginHorizontal: 15, borderRadius: 12, padding: 20, marginBottom: 15, elevation: 2 },
  cardTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 15, color: COLORS.text },
  preferencesRow: { flexDirection: 'row', justifyContent: 'space-around' },
  preferenceCard: { alignItems: 'center', flex: 1 },
  preferenceText: { marginTop: 5, color: COLORS.secondary, fontWeight: '500', textTransform: 'capitalize' },
  // Logout
  settingsRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.card, paddingHorizontal: 20, paddingVertical: 15, marginHorizontal: 15, borderRadius: 12, marginBottom: 20, elevation: 2 },
  settingsText: { flex: 1, marginLeft: 15, fontSize: 16, color: COLORS.error, fontWeight: '500' },
});