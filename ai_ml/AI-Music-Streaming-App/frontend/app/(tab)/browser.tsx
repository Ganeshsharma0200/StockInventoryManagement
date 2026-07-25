import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import Constants from 'expo-constants';

const API_URL = Constants.expoConfig?.extra?.EXPO_PUBLIC_BACKEND_URL || process.env.EXPO_PUBLIC_BACKEND_URL;

export default function BrowseScreen() {
  const router = useRouter();
  const [moods, setMoods] = useState<string[]>([]);
  const [genres, setGenres] = useState<string[]>([]);
  const [languages, setLanguages] = useState<string[]>([]);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const [moodsRes, genresRes, languagesRes] = await Promise.all([
        fetch(`${API_URL}/api/categories/moods`),
        fetch(`${API_URL}/api/categories/genres`),
        fetch(`${API_URL}/api/categories/languages`),
      ]);

      setMoods(await moodsRes.json());
      setGenres(await genresRes.json());
      setLanguages(await languagesRes.json());
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const renderCategoryCard = (category: string, icon: string) => (
    <TouchableOpacity key={category} style={styles.categoryCard}>
      <View style={styles.iconContainer}>
        <Ionicons name={icon as any} size={32} color="#8B5CF6" />
      </View>
      <Text style={styles.categoryText}>{category}</Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Browse</Text>
        </View>

        {/* Moods */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Moods</Text>
          <View style={styles.grid}>
            {moods.map((mood) => renderCategoryCard(mood, 'happy-outline'))}
          </View>
        </View>

        {/* Genres */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Genres</Text>
          <View style={styles.grid}>
            {genres.map((genre) => renderCategoryCard(genre, 'musical-notes-outline'))}
          </View>
        </View>

        {/* Languages */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Languages</Text>
          <View style={styles.grid}>
            {languages.map((language) => renderCategoryCard(language, 'language-outline'))}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0E0E0E',
  },
  scrollContent: {
    paddingBottom: 100,
  },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFF',
  },
  section: {
    marginTop: 24,
    paddingHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFF',
    marginBottom: 16,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -8,
  },
  categoryCard: {
    width: '31%',
    marginHorizontal: '1%',
    marginBottom: 16,
    backgroundColor: '#1A1A1A',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  iconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(139, 92, 246, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  categoryText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFF',
    textAlign: 'center',
  },
});
