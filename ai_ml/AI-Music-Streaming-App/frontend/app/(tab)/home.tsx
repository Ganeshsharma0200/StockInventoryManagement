import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useMusic } from '../../contexts/MusicContext';
import Constants from 'expo-constants';

const API_URL = Constants.expoConfig?.extra?.EXPO_PUBLIC_BACKEND_URL || process.env.EXPO_PUBLIC_BACKEND_URL;

interface Song {
  id: string;
  title: string;
  artist: string;
  coverImageUrl: string;
  audioUrl: string;
  mood: string;
  genre: string;
  duration: number;
}

export default function HomeScreen() {
  const { playSong } = useMusic();
  const [trending, setTrending] = useState<Song[]>([]);
  const [newSongs, setNewSongs] = useState<Song[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSongs();
  }, []);

  const fetchSongs = async () => {
    try {
      const [trendingRes, newRes] = await Promise.all([
        fetch(`${API_URL}/api/songs/trending?limit=10`),
        fetch(`${API_URL}/api/songs/new?limit=10`),
      ]);

      const trendingData = await trendingRes.json();
      const newData = await newRes.json();

      setTrending(trendingData);
      setNewSongs(newData);
    } catch (error) {
      console.error('Error fetching songs:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePlaySong = (song: Song) => {
    playSong(song);
  };

  const renderSongCard = (song: Song) => (
    <TouchableOpacity
      key={song.id}
      style={styles.songCard}
      onPress={() => handlePlaySong(song)}
    >
      <Image source={{ uri: song.coverImageUrl }} style={styles.coverImage} />
      <LinearGradient
        colors={['transparent', 'rgba(0,0,0,0.8)']}
        style={styles.gradient}
      >
        <View style={styles.playButton}>
          <Ionicons name="play" size={24} color="#FFF" />
        </View>
      </LinearGradient>
      <Text style={styles.songTitle} numberOfLines={1}>
        {song.title}
      </Text>
      <Text style={styles.songArtist} numberOfLines={1}>
        {song.artist}
      </Text>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#8B5CF6" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>AI Music</Text>
          <TouchableOpacity>
            <Ionicons name="notifications-outline" size={24} color="#FFF" />
          </TouchableOpacity>
        </View>

        {/* Trending Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Trending Now</Text>
            <TouchableOpacity>
              <Text style={styles.seeAll}>See All</Text>
            </TouchableOpacity>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {trending.map(renderSongCard)}
          </ScrollView>
        </View>

        {/* New Songs Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Newly Generated</Text>
            <TouchableOpacity>
              <Text style={styles.seeAll}>See All</Text>
            </TouchableOpacity>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {newSongs.map(renderSongCard)}
          </ScrollView>
        </View>

        {/* Mood Categories */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Browse by Mood</Text>
          <View style={styles.moodGrid}>
            {['Happy', 'Sad', 'Chill', 'Party', 'Workout', 'Sleep'].map((mood) => (
              <TouchableOpacity key={mood} style={styles.moodCard}>
                <LinearGradient
                  colors={['#8B5CF6', '#EC4899']}
                  style={styles.moodGradient}
                >
                  <Text style={styles.moodText}>{mood}</Text>
                </LinearGradient>
              </TouchableOpacity>
            ))}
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0E0E0E',
  },
  scrollContent: {
    paddingBottom: 100,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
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
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFF',
  },
  seeAll: {
    fontSize: 14,
    color: '#8B5CF6',
    fontWeight: '600',
  },
  songCard: {
    width: 150,
    marginLeft: 16,
    marginBottom: 8,
  },
  coverImage: {
    width: 150,
    height: 150,
    borderRadius: 12,
    backgroundColor: '#1A1A1A',
  },
  gradient: {
    position: 'absolute',
    width: 150,
    height: 150,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  playButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#8B5CF6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  songTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFF',
    marginTop: 8,
  },
  songArtist: {
    fontSize: 12,
    color: '#999',
    marginTop: 4,
  },
  moodGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 16,
    marginTop: 8,
  },
  moodCard: {
    width: '30%',
    marginRight: '3.33%',
    marginBottom: 12,
    aspectRatio: 1,
  },
  moodGradient: {
    flex: 1,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  moodText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFF',
  },
});
