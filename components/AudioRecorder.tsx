import { Ionicons } from '@expo/vector-icons';
import { Audio } from 'expo-av';
import React, { useEffect, useRef, useState } from 'react';
import { Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Colors } from '../constants/Colors';

interface AudioRecorderProps {
  onRecordingComplete: (uri: string) => void;
  onRecordingStart?: () => void;
  maxDuration?: number;
}

export default function AudioRecorder({ 
  onRecordingComplete, 
  onRecordingStart,
  maxDuration = 60000 
}: AudioRecorderProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [recordingDuration, setRecordingDuration] = useState(0);
  const [recording, setRecording] = useState<Audio.Recording | null>(null);
  const durationRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (durationRef.current) {
        clearInterval(durationRef.current);
        durationRef.current = null;
      }
      if (recording) {
        stopRecording();
      }
    };
  }, [recording]);

  const startRecording = async () => {
    try {
      // Call recording start callback
      if (onRecordingStart) {
        onRecordingStart();
      }

      await Audio.requestPermissionsAsync();
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
        staysActiveInBackground: true,
      });

      const { recording: newRecording } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY
      );

      setRecording(newRecording);
      setIsRecording(true);
      setRecordingDuration(0);

      // Start duration timer
      durationRef.current = setInterval(() => {
        setRecordingDuration(prev => {
          if (prev >= maxDuration) {
            stopRecording();
            return prev;
          }
          return prev + 1000;
        });
      }, 1000) as unknown as number;

    } catch (error) {
      console.error('Failed to start recording:', error);
      Alert.alert('Error', 'Cannot access microphone. Please check permissions.');
    }
  };

 const stopRecording = async () => {
  try {
    if (durationRef.current) {
      clearInterval(durationRef.current);
      durationRef.current = null;
    }

    if (recording) {
      // ✅ FIXED: Check if recording is still active before stopping
      try {
        const status = await recording.getStatusAsync();
        if (status.isRecording) {
          await recording.stopAndUnloadAsync();
        }
      } catch (stopError) {
        console.log('Recording already stopped:', stopError);
      }
      
      const uri = recording.getURI();
      
      setIsRecording(false);
      setRecording(null);

      if (uri && onRecordingComplete) {
        onRecordingComplete(uri);
      }
    }
  } catch (error) {
    console.error('Failed to stop recording:', error);
    setIsRecording(false);
  }
};

  const formatTime = (milliseconds: number) => {
    const seconds = Math.floor(milliseconds / 1000);
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  return (
    <View style={styles.container}>
      <View style={styles.recorderContainer}>
        {isRecording ? (
          <View style={styles.recordingActive}>
            <View style={styles.recordingHeader}>
              <View style={styles.recordingIndicator}>
                <View style={styles.recordingDot} />
                <Text style={styles.recordingText}>Recording Audio</Text>
              </View>
              <Text style={styles.durationText}>{formatTime(recordingDuration)}</Text>
            </View>
            
            <Text style={styles.timeRemaining}>
              {formatTime(maxDuration - recordingDuration)} remaining
            </Text>
            
            <TouchableOpacity style={styles.stopButton} onPress={stopRecording}>
              <Ionicons name="stop-circle" size={24} color={Colors.white} />
              <Text style={styles.stopButtonText}>Stop Recording</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <TouchableOpacity style={styles.startButton} onPress={startRecording}>
            <Ionicons name="mic" size={24} color={Colors.white} />
            <Text style={styles.startButtonText}>Start Audio Recording</Text>
          </TouchableOpacity>
        )}
      </View>

      {!isRecording && (
        <Text style={styles.helperText}>
          Record audio evidence • Max {maxDuration/1000} seconds
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
  },
  recorderContainer: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 20,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
  recordingActive: {
    alignItems: 'center',
    width: '100%',
  },
  recordingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    marginBottom: 8,
  },
  recordingIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  recordingDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: Colors.emergencyRed,
    marginRight: 8,
  },
  recordingText: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.emergencyRed,
  },
  durationText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.darkGray,
  },
  timeRemaining: {
    fontSize: 14,
    color: Colors.gray,
    marginBottom: 20,
  },
  stopButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.emergencyRed,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 25,
    minWidth: 180,
    justifyContent: 'center',
  },
  stopButtonText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  startButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primaryBlue,
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderRadius: 25,
    justifyContent: 'center',
  },
  startButtonText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  helperText: {
    fontSize: 12,
    color: Colors.gray,
    textAlign: 'center',
    marginTop: 12,
  },
});