import React, { useEffect } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';

export default function SplashScreen() {
  const router = useRouter();

  useEffect(() => {
    // Simulate app initialization
    const timer = setTimeout(() => {
      router.replace('/(tab)/home');
    }, 2000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <LinearGradient
      colors={['#8B5CF6', '#EC4899', '#6366F1']}
      style={styles.container}
    >
      <View style={styles.content}>
        <Text style={styles.logo}>AI Music</Text>
        <Text style={styles.tagline}>AI-Generated Music Streaming</Text>
        <ActivityIndicator size="large" color="#FFF" style={styles.loader} />
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    alignItems: 'center',
  },
  logo: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#FFF',
    marginBottom: 8,
  },
  tagline: {
    fontSize: 16,
    color: '#FFF',
    opacity: 0.9,
  },
  loader: {
    marginTop: 32,
  },
});
