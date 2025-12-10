import { Ionicons } from '@expo/vector-icons';
import { Audio } from 'expo-av';
import React, { useState } from 'react';
import {
    Alert,
    Image,
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { Colors } from '../constants/Colors';

interface Evidence {
  _id?: string;
  type: 'photo' | 'audio' | 'video';
  filename: string;
  url: string;
  thumbnailUrl?: string;
  duration?: number;
  size: number;
  mimetype: string;
  uploadedAt: string;
  description?: string;
}

interface EvidenceViewerProps {
  evidence: Evidence[];
  emergencyInfo?: {
    triggerType: string;
    timestamp: string;
    location?: {
      address: string;
    };
  };
}

export default function EvidenceViewer({ evidence, emergencyInfo }: EvidenceViewerProps) {
  const [selectedEvidence, setSelectedEvidence] = useState<Evidence | null>(null);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [sound, setSound] = useState<Audio.Sound | null>(null);

  const openEvidence = (item: Evidence) => {
    setSelectedEvidence(item);
    setIsModalVisible(true);
  };

  const closeModal = () => {
    setIsModalVisible(false);
    setSelectedEvidence(null);
    stopAudio();
  };

  const playAudio = async (audioUrl: string) => {
    try {
      if (sound) {
        await sound.unloadAsync();
      }

      await Audio.setAudioModeAsync({
        allowsRecordingIOS: false,
        playsInSilentModeIOS: true,
        staysActiveInBackground: false,
      });

      const { sound: newSound } = await Audio.Sound.createAsync(
        { uri: audioUrl },
        { shouldPlay: true }
      );

      setSound(newSound);
      setIsPlaying(true);

      newSound.setOnPlaybackStatusUpdate((status: any) => {
        if (status.didJustFinish) {
          setIsPlaying(false);
        }
      });
    } catch (error) {
      console.error('Error playing audio:', error);
      Alert.alert('Error', 'Could not play audio file');
    }
  };

  const stopAudio = async () => {
    if (sound) {
      await sound.stopAsync();
      await sound.unloadAsync();
      setSound(null);
      setIsPlaying(false);
    }
  };

  const getEvidenceIcon = (type: string) => {
    switch (type) {
      case 'photo': return 'image';
      case 'audio': return 'musical-notes';
      case 'video': return 'videocam';
      default: return 'document';
    }
  };

  const getEvidenceColor = (type: string) => {
    switch (type) {
      case 'photo': return '#4CAF50';
      case 'audio': return '#2196F3';
      case 'video': return '#FF9800';
      default: return Colors.gray;
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (evidence.length === 0) {
    return (
      <View style={styles.emptyState}>
        <Ionicons name="document-outline" size={48} color={Colors.gray} />
        <Text style={styles.emptyText}>No evidence available</Text>
        <Text style={styles.emptySubtext}>
          Evidence will appear here when captured during emergencies
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Emergency Info Header */}
      {emergencyInfo && (
        <View style={styles.emergencyHeader}>
          <Text style={styles.emergencyType}>
            {emergencyInfo.triggerType.toUpperCase()} Emergency
          </Text>
          <Text style={styles.emergencyTime}>
            {new Date(emergencyInfo.timestamp).toLocaleString()}
          </Text>
          {emergencyInfo.location?.address && (
            <Text style={styles.emergencyLocation}>
              📍 {emergencyInfo.location.address}
            </Text>
          )}
        </View>
      )}

      <Text style={styles.sectionTitle}>Evidence Collected ({evidence.length})</Text>
      
      <ScrollView style={styles.evidenceList}>
        {evidence.map((item, index) => (
          <TouchableOpacity
            key={item._id || index}
            style={styles.evidenceItem}
            onPress={() => openEvidence(item)}
          >
            <View style={[styles.evidenceIcon, { backgroundColor: getEvidenceColor(item.type) }]}>
              <Ionicons name={getEvidenceIcon(item.type)} size={20} color={Colors.white} />
            </View>
            
            <View style={styles.evidenceInfo}>
              <Text style={styles.evidenceName} numberOfLines={1}>
                {item.description || item.filename}
              </Text>
              <Text style={styles.evidenceDetails}>
                {item.type.toUpperCase()} • {formatFileSize(item.size)}
                {item.duration && ` • ${formatDuration(item.duration)}`}
              </Text>
              <Text style={styles.evidenceTime}>
                {new Date(item.uploadedAt).toLocaleString()}
              </Text>
            </View>
            
            <Ionicons name="chevron-forward" size={20} color={Colors.gray} />
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Evidence Detail Modal */}
      <Modal
        visible={isModalVisible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={closeModal}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={closeModal} style={styles.closeButton}>
              <Ionicons name="close" size={24} color={Colors.darkGray} />
            </TouchableOpacity>
            <Text style={styles.modalTitle}>
              {selectedEvidence?.type.toUpperCase()} Evidence
            </Text>
            <View style={styles.closeButton} />
          </View>

          {selectedEvidence && (
            <ScrollView style={styles.modalContent}>
              {/* Photo/Image Evidence */}
              {selectedEvidence.type === 'photo' && (
                <Image
                  source={{ uri: selectedEvidence.url }}
                  style={styles.photoEvidence}
                  resizeMode="contain"
                />
              )}

              {/* Audio Evidence */}
              {selectedEvidence.type === 'audio' && (
                <View style={styles.audioEvidence}>
                  <Ionicons name="musical-notes" size={64} color={Colors.primaryBlue} />
                  <Text style={styles.audioTitle}>Audio Recording</Text>
                  {selectedEvidence.duration && (
                    <Text style={styles.audioDuration}>
                      Duration: {formatDuration(selectedEvidence.duration)}
                    </Text>
                  )}
                  
                  <TouchableOpacity
                    style={[styles.audioButton, isPlaying && styles.audioButtonActive]}
                    onPress={isPlaying ? stopAudio : () => playAudio(selectedEvidence.url)}
                  >
                    <Ionicons
                      name={isPlaying ? 'pause' : 'play'}
                      size={24}
                      color={Colors.white}
                    />
                    <Text style={styles.audioButtonText}>
                      {isPlaying ? 'Pause' : 'Play'} Audio
                    </Text>
                  </TouchableOpacity>
                </View>
              )}

              {/* Video Evidence */}
              {selectedEvidence.type === 'video' && (
                <View style={styles.videoEvidence}>
                  <Ionicons name="videocam" size={64} color={Colors.primaryBlue} />
                  <Text style={styles.videoTitle}>Video Recording</Text>
                  {selectedEvidence.duration && (
                    <Text style={styles.videoDuration}>
                      Duration: {formatDuration(selectedEvidence.duration)}
                    </Text>
                  )}
                  <Text style={styles.videoNote}>
                    Video playback would be implemented here
                  </Text>
                </View>
              )}

              {/* Evidence Metadata */}
              <View style={styles.metadata}>
                <Text style={styles.metadataTitle}>File Information</Text>
                <View style={styles.metadataItem}>
                  <Text style={styles.metadataLabel}>Filename:</Text>
                  <Text style={styles.metadataValue}>{selectedEvidence.filename}</Text>
                </View>
                <View style={styles.metadataItem}>
                  <Text style={styles.metadataLabel}>Type:</Text>
                  <Text style={styles.metadataValue}>{selectedEvidence.type}</Text>
                </View>
                <View style={styles.metadataItem}>
                  <Text style={styles.metadataLabel}>Size:</Text>
                  <Text style={styles.metadataValue}>{formatFileSize(selectedEvidence.size)}</Text>
                </View>
                <View style={styles.metadataItem}>
                  <Text style={styles.metadataLabel}>Uploaded:</Text>
                  <Text style={styles.metadataValue}>
                    {new Date(selectedEvidence.uploadedAt).toLocaleString()}
                  </Text>
                </View>
                {selectedEvidence.description && (
                  <View style={styles.metadataItem}>
                    <Text style={styles.metadataLabel}>Description:</Text>
                    <Text style={styles.metadataValue}>{selectedEvidence.description}</Text>
                  </View>
                )}
              </View>
            </ScrollView>
          )}
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.gray,
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: Colors.gray,
    textAlign: 'center',
    lineHeight: 20,
  },
  emergencyHeader: {
    backgroundColor: Colors.white,
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.lightGray,
  },
  emergencyType: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.emergencyRed,
    marginBottom: 4,
  },
  emergencyTime: {
    fontSize: 14,
    color: Colors.gray,
    marginBottom: 4,
  },
  emergencyLocation: {
    fontSize: 14,
    color: Colors.darkGray,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.darkGray,
    margin: 16,
    marginBottom: 8,
  },
  evidenceList: {
    flex: 1,
    paddingHorizontal: 16,
  },
  evidenceItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  evidenceIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  evidenceInfo: {
    flex: 1,
  },
  evidenceName: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.darkGray,
    marginBottom: 4,
  },
  evidenceDetails: {
    fontSize: 12,
    color: Colors.gray,
    marginBottom: 2,
  },
  evidenceTime: {
    fontSize: 11,
    color: Colors.gray,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.lightGray,
    backgroundColor: Colors.white,
  },
  closeButton: {
    padding: 4,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.darkGray,
  },
  modalContent: {
    flex: 1,
  },
  photoEvidence: {
    width: '100%',
    height: 300,
    backgroundColor: Colors.black,
  },
  audioEvidence: {
    alignItems: 'center',
    padding: 40,
    backgroundColor: Colors.white,
    margin: 16,
    borderRadius: 12,
  },
  audioTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.darkGray,
    marginTop: 16,
    marginBottom: 8,
  },
  audioDuration: {
    fontSize: 14,
    color: Colors.gray,
    marginBottom: 24,
  },
  audioButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primaryBlue,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 25,
  },
  audioButtonActive: {
    backgroundColor: Colors.emergencyRed,
  },
  audioButtonText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  videoEvidence: {
    alignItems: 'center',
    padding: 40,
    backgroundColor: Colors.white,
    margin: 16,
    borderRadius: 12,
  },
  videoTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.darkGray,
    marginTop: 16,
    marginBottom: 8,
  },
  videoDuration: {
    fontSize: 14,
    color: Colors.gray,
    marginBottom: 8,
  },
  videoNote: {
    fontSize: 12,
    color: Colors.gray,
    fontStyle: 'italic',
    textAlign: 'center',
  },
  metadata: {
    backgroundColor: Colors.white,
    margin: 16,
    padding: 16,
    borderRadius: 12,
  },
  metadataTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.darkGray,
    marginBottom: 16,
  },
  metadataItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  metadataLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.gray,
    flex: 1,
  },
  metadataValue: {
    fontSize: 14,
    color: Colors.darkGray,
    flex: 2,
    textAlign: 'right',
  },
});