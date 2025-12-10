import { CameraType, CameraView, useCameraPermissions } from 'expo-camera';
import React, { useRef, useState } from 'react';
import { Alert, Image, Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import AudioRecorder from '../../components/AudioRecorder';
import SOSButton from '../../components/SOSButton';
import { Colors } from '../../constants/Colors';
import { useEmergency } from '../../hooks/useEmergency';
import { evidenceService } from '../../services/evidence';

export default function EmergencyScreen() {
  const [facing, setFacing] = useState<CameraType>('back');
  const [permission, requestPermission] = useCameraPermissions();
  const [capturedPhoto, setCapturedPhoto] = useState<string | null>(null);
  const [audioUri, setAudioUri] = useState<string | null>(null);
  const [showEvidenceOptions, setShowEvidenceOptions] = useState(false);
  const [activeEvidenceType, setActiveEvidenceType] = useState<'photo' | 'audio' | null>(null);
  const [isRecordingAudio, setIsRecordingAudio] = useState(false);
  const [cameraReady, setCameraReady] = useState(false);
  const cameraRef = useRef<CameraView>(null);
  
  const { triggerEmergency } = useEmergency();

  const capturePhoto = async () => {
    if (cameraRef.current && cameraReady) {
      try {
        const photo = await cameraRef.current.takePictureAsync({
          quality: 0.8,
          base64: true,
          exif: true
        });
        setCapturedPhoto(photo.uri);
        setActiveEvidenceType('photo');
        console.log('📸 Photo captured:', photo.uri);
        setShowEvidenceOptions(false);
        
        await evidenceService.saveEvidence('photo', photo.uri);
        console.log('✅ Photo saved to evidence history');
        
        return photo.uri;
      } catch (error) {
        console.error('Failed to capture photo:', error);
        Alert.alert('Error', 'Failed to capture photo');
        return null;
      }
    } else {
      Alert.alert('Camera Not Ready', 'Please wait for camera to initialize');
      return null;
    }
  };

  const handleAudioRecordingComplete = async (uri: string) => {
    try {
      setAudioUri(uri);
      setActiveEvidenceType('audio');
      setShowEvidenceOptions(false);
      setIsRecordingAudio(false);
      console.log('🎤 Audio recording saved:', uri);
      
      await evidenceService.saveEvidence('audio', uri);
      console.log('✅ Audio saved to evidence history');
      
    } catch (error) {
      console.error('Failed to save audio evidence:', error);
    }
  };

  const handleAudioRecordingStart = () => {
    setIsRecordingAudio(true);
    setShowEvidenceOptions(false);
  };

  const handleEmergencyActivation = async () => {
    try {
      Alert.alert(
        'Confirm Emergency',
        'This will trigger an emergency alert and notify your contacts. Continue?',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Confirm',
            style: 'destructive',
            onPress: async () => {
              await triggerEmergency('sos', { immediate: true });
            }
          }
        ]
      );
    } catch (error) {
      Alert.alert('Error', 'Failed to activate emergency mode');
    }
  };

  const handleDirectEmergency = async () => {
    try {
      await triggerEmergency('sos', { immediate: true });
    } catch (error) {
      Alert.alert('Error', 'Emergency activation failed');
    }
  };

  const clearEvidence = () => {
    setCapturedPhoto(null);
    setAudioUri(null);
    setActiveEvidenceType(null);
  };

  const debugEvidenceStorage = async () => {
    console.log('🔍 Debugging evidence storage...');
    await evidenceService.debugEvidenceStorage();
  };

  if (!permission || !permission.granted) {
    return (
      <View style={styles.centered}>
        <Text style={styles.title}>Emergency Mode</Text>
        <Text style={styles.subtitle}>Camera access required for evidence collection</Text>
        <TouchableOpacity style={styles.grantButton} onPress={requestPermission}>
          <Text style={styles.grantButtonText}>Grant Camera Permission</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <CameraView
        ref={cameraRef}
        style={styles.camera}
        facing={facing}
        enableTorch={false}
        onCameraReady={() => {
          console.log('📷 Camera ready');
          setCameraReady(true);
        }}
      />
      
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Emergency Mode</Text>
        <Text style={styles.headerSubtitle}>Collect evidence for safety</Text>
      </View>

      {(capturedPhoto || audioUri) && (
        <View style={styles.evidencePreviewBar}>
          <Text style={styles.evidencePreviewTitle}>📁 Collected Evidence</Text>
          <View style={styles.evidenceItems}>
            {capturedPhoto && (
              <TouchableOpacity 
                style={styles.evidenceItem}
                onPress={() => setActiveEvidenceType('photo')}
              >
                <Image source={{ uri: capturedPhoto }} style={styles.evidenceThumbnail} />
                <Text style={styles.evidenceLabel}>Photo</Text>
              </TouchableOpacity>
            )}
            {audioUri && (
              <TouchableOpacity 
                style={styles.evidenceItem}
                onPress={() => setActiveEvidenceType('audio')}
              >
                <View style={[styles.evidenceThumbnail, styles.audioThumbnail]}>
                  <Text style={styles.evidenceIcon}>🎤</Text>
                </View>
                <Text style={styles.evidenceLabel}>Audio</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      )}

      <TouchableOpacity 
        style={styles.evidenceOptionsButton}
        onPress={() => setShowEvidenceOptions(true)}
      >
        <Text style={styles.evidenceOptionsButtonText}>+ Collect Evidence</Text>
      </TouchableOpacity>

      <View style={styles.sosContainer}>
        <SOSButton 
          onPress={handleEmergencyActivation}
          onLongPress={handleDirectEmergency}
        />
        <Text style={styles.instruction}>
          Tap for confirmation{"\n"}
          Hold for immediate SOS
        </Text>
      </View>

      <View style={styles.controls}>
        <TouchableOpacity 
          style={styles.controlButton}
          onPress={() => setFacing(facing === 'back' ? 'front' : 'back')}
        >
          <Text style={styles.controlButtonText}>🔄 Flip Camera</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.controlButton, { backgroundColor: '#666' }]}
          onPress={debugEvidenceStorage}
        >
          <Text style={styles.controlButtonText}>🐛 Debug</Text>
        </TouchableOpacity>
        
        {(capturedPhoto || audioUri) && (
          <TouchableOpacity 
            style={[styles.controlButton, styles.clearButton]}
            onPress={clearEvidence}
          >
            <Text style={styles.controlButtonText}>🗑️ Clear</Text>
          </TouchableOpacity>
        )}
      </View>

      <Modal
        visible={showEvidenceOptions}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowEvidenceOptions(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.evidenceOptionsModal}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Collect Evidence</Text>
              <Text style={styles.modalSubtitle}>Choose type of evidence to collect</Text>
            </View>
            
            <View style={styles.evidenceOptions}>
              <TouchableOpacity 
                style={styles.evidenceOption}
                onPress={capturePhoto}
              >
                <View style={[styles.optionIcon, styles.photoIcon]}>
                  <Text style={styles.optionIconText}>📸</Text>
                </View>
                <View style={styles.optionText}>
                  <Text style={styles.optionTitle}>Take Photo</Text>
                  <Text style={styles.optionDesc}>Capture photo evidence</Text>
                </View>
              </TouchableOpacity>

              <TouchableOpacity 
                style={styles.evidenceOption}
                onPress={handleAudioRecordingStart}
              >
                <View style={[styles.optionIcon, styles.audioIcon]}>
                  <Text style={styles.optionIconText}>🎤</Text>
                </View>
                <View style={styles.optionText}>
                  <Text style={styles.optionTitle}>Record Audio</Text>
                  <Text style={styles.optionDesc}>Record audio evidence</Text>
                </View>
              </TouchableOpacity>
            </View>

            <TouchableOpacity 
              style={styles.cancelButton}
              onPress={() => setShowEvidenceOptions(false)}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {isRecordingAudio && (
        <View style={styles.audioRecorderContainer}>
          <AudioRecorder 
            onRecordingComplete={handleAudioRecordingComplete}
            onRecordingStart={handleAudioRecordingStart}
            maxDuration={60000}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#000' 
  },
  camera: { 
    flex: 1 
  },
  header: {
    position: 'absolute',
    top: 50,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  headerTitle: {
    color: 'white',
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  headerSubtitle: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 14,
  },
  evidencePreviewBar: {
    position: 'absolute',
    top: 120,
    left: 16,
    right: 16,
    backgroundColor: 'rgba(0,0,0,0.9)',
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  evidencePreviewTitle: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  evidenceItems: {
    flexDirection: 'row',
    gap: 12,
  },
  evidenceItem: {
    alignItems: 'center',
  },
  evidenceThumbnail: {
    width: 60,
    height: 60,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  audioThumbnail: {
    backgroundColor: '#2196F3',
  },
  evidenceIcon: {
    fontSize: 20,
  },
  evidenceLabel: {
    color: 'white',
    fontSize: 12,
    marginTop: 6,
    fontWeight: '500',
  },
  evidenceOptionsButton: {
    position: 'absolute',
    top: 120,
    right: 16,
    backgroundColor: Colors.primaryBlue,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 25,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  evidenceOptionsButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  sosContainer: {
    position: 'absolute',
    bottom: 200,
    alignSelf: 'center',
    alignItems: 'center',
  },
  instruction: {
    color: 'white',
    textAlign: 'center',
    marginTop: 16,
    fontSize: 12,
    lineHeight: 16,
    opacity: 0.8,
  },
  audioRecorderContainer: {
    position: 'absolute',
    bottom: 120,
    left: 16,
    right: 16,
  },
  controls: {
    position: 'absolute',
    bottom: 80,
    alignSelf: 'center',
    flexDirection: 'row',
    gap: 16,
  },
  controlButton: {
    backgroundColor: 'rgba(255,255,255,0.15)',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  clearButton: {
    backgroundColor: 'rgba(255,59,48,0.2)',
    borderColor: 'rgba(255,59,48,0.5)',
  },
  controlButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.8)',
    justifyContent: 'flex-end',
  },
  evidenceOptionsModal: {
    backgroundColor: Colors.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: 40,
  },
  modalHeader: {
    alignItems: 'center',
    marginBottom: 24,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: Colors.darkGray,
    marginBottom: 8,
  },
  modalSubtitle: {
    fontSize: 16,
    color: Colors.gray,
    textAlign: 'center',
  },
  evidenceOptions: {
    gap: 12,
    marginBottom: 20,
  },
  evidenceOption: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.background,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.lightGray,
  },
  optionIcon: {
    width: 50,
    height: 50,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  photoIcon: {
    backgroundColor: '#4CAF50',
  },
  audioIcon: {
    backgroundColor: '#2196F3',
  },
  optionIconText: {
    fontSize: 20,
  },
  optionText: {
    flex: 1,
  },
  optionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.darkGray,
    marginBottom: 4,
  },
  optionDesc: {
    fontSize: 14,
    color: Colors.gray,
  },
  cancelButton: {
    backgroundColor: Colors.lightGray,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.gray,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: Colors.background,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.darkGray,
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    color: Colors.gray,
    textAlign: 'center',
    marginBottom: 20,
  },
  grantButton: {
    backgroundColor: Colors.primaryBlue,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  grantButtonText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: 'bold',
  },
});