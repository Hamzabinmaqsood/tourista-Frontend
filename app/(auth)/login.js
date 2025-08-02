// In app/(auth)/login.js
import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, StyleSheet, Alert, ImageBackground, TouchableOpacity, ActivityIndicator, KeyboardAvoidingView, Platform,Image } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../../context/AuthContext';
import { COLORS } from '../../constants/theme';
import axios from 'axios';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import Animated, { useSharedValue, useAnimatedStyle, withTiming, withRepeat } from 'react-native-reanimated';

const API_URL = 'http://10.49.47.189:8000/api/auth/login/';

// Reusable animated input component
const AnimatedInput = ({ icon, placeholder, value, onChangeText, secureTextEntry = false }) => {
  const [isFocused, setIsFocused] = useState(false);
  const labelPosition = useSharedValue(value ? -12 : 16);
  const labelSize = useSharedValue(value ? 12 : 16);

  const animatedLabelStyle = useAnimatedStyle(() => {
    return {
      top: withTiming(labelPosition.value, { duration: 200 }),
      fontSize: withTiming(labelSize.value, { duration: 200 }),
    };
  });

  const onFocus = () => {
    setIsFocused(true);
    labelPosition.value = -12;
    labelSize.value = 12;
  };

  const onBlur = () => {
    setIsFocused(false);
    if (!value) {
      labelPosition.value = 16;
      labelSize.value = 16;
    }
  };

  return (
    <View style={[styles.inputContainer, isFocused && { borderColor: COLORS.primary }]}>
      <Ionicons name={icon} size={20} color={isFocused ? COLORS.primary : '#ccc'} style={styles.inputIcon} />
      <Animated.Text style={[styles.label, animatedLabelStyle]}>{placeholder}</Animated.Text>
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChangeText}
        secureTextEntry={secureTextEntry}
        onFocus={onFocus}
        onBlur={onBlur}
        placeholderTextColor="transparent"
      />
    </View>
  );
};

export default function LoginScreen() {
  // ... (hooks and login logic remain the same)
  const { login, loginAsGuest } = useAuth();
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async () => {
    setIsLoading(true);
    try {
      const response = await axios.post(API_URL, { username, password });
      await login(response.data.access, response.data.refresh);
    } catch (error) {
      Alert.alert('Login Failed', 'Please check your credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ImageBackground
      source={require('../../assets/images/login-bg.png')}
      style={styles.container}
    >
      <LinearGradient colors={['rgba(10, 61, 98, 0.5)', 'rgba(10, 61, 98, 0.9)']} style={styles.overlay} />
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={styles.contentContainer}>
        <Text style={styles.welcomeTitle}>Welcome back, Explorer!</Text>
        <Image 
          source={require('../../assets/images/logo.png')}
          style={styles.logo}
        />

        <BlurView intensity={30} tint="dark" style={styles.formContainer}>
          <AnimatedInput icon="person-outline" placeholder="Username" value={username} onChangeText={setUsername} />
          <AnimatedInput icon="lock-closed-outline" placeholder="Password" value={password} onChangeText={setPassword} secureTextEntry />
          
          <TouchableOpacity
            style={styles.button}
            onPress={handleLogin}
            disabled={isLoading}
          >
            <LinearGradient colors={[COLORS.primary, '#FF8C00']} style={styles.gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
              {isLoading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>🔒 Login to Tourista</Text>}
            </LinearGradient>
          </TouchableOpacity>
          
          <TouchableOpacity onPress={loginAsGuest}>
            <Text style={styles.guestButton}>➡️ Continue as Guest</Text>
          </TouchableOpacity>
        </BlurView>

        <TouchableOpacity onPress={() => router.push('/register')}>
          <Text style={styles.linkText}>Don't have an account? Sign Up</Text>
        </TouchableOpacity>
      </KeyboardAvoidingView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  overlay: { ...StyleSheet.absoluteFillObject },
  contentContainer: { flex: 1, justifyContent: 'center', padding: 20 },
  welcomeTitle: { fontSize: 36, fontWeight: 'bold', color: '#fff', textAlign: 'center', marginBottom: 30, textShadowColor: 'rgba(0, 0, 0, 0.5)', textShadowOffset: {width: 1, height: 1}, textShadowRadius: 2 },
  formContainer: { borderRadius: 20, overflow: 'hidden', padding: 20 },
  inputContainer: { flexDirection: 'row', alignItems: 'center', height: 55, backgroundColor: 'rgba(255, 255, 255, 0.1)', borderRadius: 10, marginBottom: 15, borderWidth: 1, borderColor: 'transparent' },
  inputIcon: { marginHorizontal: 15 },
  label: { position: 'absolute', left: 50, color: '#ccc' },
  input: { flex: 1, color: '#fff', fontSize: 16 },
  button: { borderRadius: 10, overflow: 'hidden', marginTop: 10 },
  gradient: { padding: 15, alignItems: 'center' },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  guestButton: { textAlign: 'center', color: '#fff', marginTop: 20, padding: 10, borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.5)', borderRadius: 10 },
  linkText: { textAlign: 'center', color: '#fff', marginTop: 20 },
  logo: {
    width: 180,
    height: 60,
    resizeMode: 'contain',
    alignSelf: 'center',
    marginBottom: 30,
  },
});