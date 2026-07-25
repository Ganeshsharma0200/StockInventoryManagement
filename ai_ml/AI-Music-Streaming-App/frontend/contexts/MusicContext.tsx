import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { Audio } from 'expo-av';
import Constants from 'expo-constants';

interface Song {
  id: string;
  title: string;
  artist: string;
  coverImageUrl: string;
  audioUrl: string;
  mood: string;
  genre: string;
  duration: number;
  playCount?: number;
}

interface MusicContextType {
  currentSong: Song | null;
  isPlaying: boolean;
  position: number;
  duration: number;
  trendingSongs: Song[];
  playSong: (song: Song) => Promise<void>;
  pauseSong: () => Promise<void>;
  resumeSong: () => Promise<void>;
  seekTo: (position: number) => Promise<void>;
  playNext: () => void;
  playPrevious: () => void;
  toggleShuffle: () => void;
  toggleRepeat: () => void;
  shuffle: boolean;
  repeat: 'off' | 'one' | 'all';
  addToQueue: (song: Song) => void;
  clearQueue: () => void;
}

const MusicContext = createContext<MusicContextType | undefined>(undefined);

const API_URL = Constants.expoConfig?.extra?.EXPO_PUBLIC_BACKEND_URL || process.env.EXPO_PUBLIC_BACKEND_URL;

export function MusicProvider({ children }: { children: React.ReactNode }) {
  const [currentSong, setCurrentSong] = useState<Song | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [position, setPosition] = useState(0);
  const [duration, setDuration] = useState(0);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState<'off' | 'one' | 'all'>('off');
  const [trendingSongs, setTrendingSongs] = useState<Song[]>([]);
  const [queue, setQueue] = useState<Song[]>([]);
  const [queueIndex, setQueueIndex] = useState(0);
  const sound = useRef<Audio.Sound | null>(null);

  useEffect(() => {
    // Configure audio mode
    Audio.setAudioModeAsync({
      playsInSilentModeIOS: true,
      staysActiveInBackground: true,
    });

    // Fetch initial trending songs
    fetchTrendingSongs();

    // Setup real-time listener for trending songs (auto-refresh every 30 seconds)
    const interval = setInterval(fetchTrendingSongs, 30000);

    return () => {
      if (sound.current) {
        sound.current.unloadAsync();
      }
      clearInterval(interval);
    };
  }, []);

  const fetchTrendingSongs = async () => {
    try {
      const response = await fetch(`${API_URL}/api/songs/trending?limit=20`);
      if (response.ok) {
        const songs = await response.json();
        setTrendingSongs(songs);
      }
    } catch (error) {
      console.error('Error fetching trending songs:', error);
    }
  };

  const playSong = async (song: Song) => {
    try {
      // Unload previous sound
      if (sound.current) {
        await sound.current.unloadAsync();
      }

      // Create new sound
      const { sound: newSound } = await Audio.Sound.createAsync(
        { uri: song.audioUrl },
        { shouldPlay: true },
        onPlaybackStatusUpdate
      );

      sound.current = newSound;
      setCurrentSong(song);
      setIsPlaying(true);
    } catch (error) {
      console.error('Error playing song:', error);
    }
  };

  const pauseSong = async () => {
    if (sound.current) {
      await sound.current.pauseAsync();
      setIsPlaying(false);
    }
  };

  const resumeSong = async () => {
    if (sound.current) {
      await sound.current.playAsync();
      setIsPlaying(true);
    }
  };

  const seekTo = async (newPosition: number) => {
    if (sound.current) {
      await sound.current.setPositionAsync(newPosition);
    }
  };

  const onPlaybackStatusUpdate = (status: any) => {
    if (status.isLoaded) {
      setPosition(status.positionMillis);
      setDuration(status.durationMillis || 0);
      setIsPlaying(status.isPlaying);

      // Handle song end
      if (status.didJustFinish) {
        if (repeat === 'one') {
          sound.current?.replayAsync();
        } else {
          playNext();
        }
      }
    }
  };

  const playNext = () => {
    if (queue.length === 0) return;
    
    let nextIndex = queueIndex + 1;
    if (shuffle) {
      nextIndex = Math.floor(Math.random() * queue.length);
    } else if (nextIndex >= queue.length) {
      nextIndex = 0;
    }
    
    setQueueIndex(nextIndex);
    playSong(queue[nextIndex]);
  };

  const playPrevious = () => {
    if (queue.length === 0) return;
    
    let prevIndex = queueIndex - 1;
    if (prevIndex < 0) {
      prevIndex = queue.length - 1;
    }
    
    setQueueIndex(prevIndex);
    playSong(queue[prevIndex]);
  };

  const toggleShuffle = () => {
    setShuffle(!shuffle);
  };

  const toggleRepeat = () => {
    setRepeat((prev) => {
      if (prev === 'off') return 'all';
      if (prev === 'all') return 'one';
      return 'off';
    });
  };

  const addToQueue = (song: Song) => {
    setQueue([...queue, song]);
  };

  const clearQueue = () => {
    setQueue([]);
    setQueueIndex(0);
  };

  return (
    <MusicContext.Provider
      value={{
        currentSong,
        isPlaying,
        position,
        duration,
        trendingSongs,
        playSong,
        pauseSong,
        resumeSong,
        seekTo,
        playNext,
        playPrevious,
        toggleShuffle,
        toggleRepeat,
        shuffle,
        repeat,
        addToQueue,
        clearQueue,
      }}
    >
      {children}
    </MusicContext.Provider>
  );
}

export function useMusic() {
  const context = useContext(MusicContext);
  if (!context) {
    throw new Error('useMusic must be used within MusicProvider');
  }
  return context;
}
