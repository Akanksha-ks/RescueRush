import { Ionicons } from '@expo/vector-icons';
import { Audio, AVPlaybackStatus } from 'expo-av';
import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Colors } from '../constants/Colors';

interface AudioPlayerProps {
  uri: string;
  title?: string;
  small?: boolean;
}

export default function AudioPlayer({ uri, title = 'Audio evidence', small = false }: AudioPlayerProps) {
  const soundRef = useRef<Audio.Sound | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [durationMillis, setDurationMillis] = useState<number>(0);
  const [positionMillis, setPositionMillis] = useState<number>(0);

  useEffect(() => {
  return () => {
    // call async function but don't return its promise
    unload();
  };
}, []);


  useEffect(() => {
    unload();
  }, [uri]);

  const load = async () => {
    if (!uri) return;
    setIsLoading(true);
    try {
      await unload();

      const { sound } = await Audio.Sound.createAsync(
        { uri },
        { shouldPlay: false },
        onPlaybackStatusUpdate
      );

      soundRef.current = sound;

      const status = await sound.getStatusAsync();
      if (status.isLoaded) {
        setDurationMillis(status.durationMillis ?? 0);
      }
    } catch (e) {
      console.error("Audio load error:", e);
    }
    setIsLoading(false);
  };

  const unload = async () => {
    try {
      if (soundRef.current) {
        const s = soundRef.current;
        try { await s.stopAsync(); } catch {}
        await s.unloadAsync();
        s.setOnPlaybackStatusUpdate(null); // FIXED
        soundRef.current = null;
      }
      setIsPlaying(false);
      setPositionMillis(0);
      setDurationMillis(0);
    } catch (e) {
      console.error("Audio unload error:", e);
    }
  };

  const onPlaybackStatusUpdate = (status: AVPlaybackStatus) => {
    if (!status.isLoaded) {
      setIsPlaying(false);
      return;
    }

    setPositionMillis(status.positionMillis ?? 0);
    setDurationMillis(status.durationMillis ?? 0);
    setIsPlaying(status.isPlaying ?? false);

    if (status.didJustFinish) {
      setIsPlaying(false);
      setPositionMillis(status.durationMillis ?? 0);
    }
  };

  const handlePlayPause = async () => {
    try {
      if (!soundRef.current) await load();
      if (!soundRef.current) return;

      const status = await soundRef.current.getStatusAsync();

      if (!status.isLoaded) {
        await load();
        return;
      }

      if (status.isPlaying) {
        await soundRef.current.pauseAsync();
      } else {
        await soundRef.current.playAsync();
      }
    } catch (e) {
      console.error("Play/pause error:", e);
    }
  };

  const handleStop = async () => {
    try {
      if (soundRef.current) {
        await soundRef.current.stopAsync();
        await soundRef.current.setPositionAsync(0);
        setIsPlaying(false);
        setPositionMillis(0);
      }
    } catch (e) {
      console.error("Stop error:", e);
    }
  };

  const formattedTime = (ms: number) => {
    const totalSeconds = Math.floor(ms / 1000);
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  return (
    <View style={[styles.container, small && styles.smallContainer]}>
      <View style={styles.left}>
        <TouchableOpacity onPress={handlePlayPause} style={styles.playButton}>
          {isLoading ? (
            <ActivityIndicator size="small" color={Colors.white} />
          ) : (
            <Ionicons
              name={isPlaying ? 'pause' : 'play'}
              size={small ? 16 : 20}
              color={Colors.white}
            />
          )}
        </TouchableOpacity>

        <TouchableOpacity onPress={handleStop} style={styles.stopButton}>
          <Ionicons name="stop" size={16} color={Colors.emergencyRed} />
        </TouchableOpacity>
      </View>

      <View style={styles.mid}>
        <Text style={[styles.title, small && styles.smallTitle]} numberOfLines={1}>
          {title}
        </Text>
        <Text style={[styles.time, small && styles.smallTime]}>
          {formattedTime(positionMillis)} / {formattedTime(durationMillis)}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    backgroundColor: Colors.white,
    padding: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.lightGray,
    alignItems: "center",
  },
  smallContainer: { padding: 6 },
  left: { flexDirection: "row", alignItems: "center", marginRight: 8 },
  playButton: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: Colors.primaryBlue,
    justifyContent: "center", alignItems: "center",
    marginRight: 6,
  },
  stopButton: {
    padding: 6,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  mid: { flex: 1 },
  title: { fontSize: 14, fontWeight: "600", color: Colors.darkGray },
  smallTitle: { fontSize: 12 },
  time: { fontSize: 12, color: Colors.gray, marginTop: 2 },
  smallTime: { fontSize: 10 },
});
