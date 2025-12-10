import { Ionicons } from '@expo/vector-icons';
import { Audio } from 'expo-av';
import React, { useEffect, useState } from 'react';
import { Alert, FlatList, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Colors } from '../../constants/Colors';
import { useAuth } from '../../contexts/AuthContext'; // Import auth context
import { emergencyService } from '../../services/emergency';
import { EvidenceItem, evidenceService } from '../../services/evidence';

/* ----------------------------------------------------
      INLINE AUDIO PLAYER
----------------------------------------------------- */
const AudioPlayer = ({ uri }: { uri: string }) => {
  const [sound, setSound] = useState<Audio.Sound | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const play = async () => {
    try {
      if (sound) {
        await sound.playAsync();
        setIsPlaying(true);
        return;
      }

      const { sound: newSound } = await Audio.Sound.createAsync(
        { uri },
        { shouldPlay: true }
      );

      setSound(newSound);
      setIsPlaying(true);

      newSound.setOnPlaybackStatusUpdate((status) => {
        if (status.isLoaded && status.didJustFinish) {
          newSound.unloadAsync();
          setSound(null);
          setIsPlaying(false);
        }
      });
    } catch (err) {
      console.error("Audio play error:", err);
    }
  };

  const pause = async () => {
    if (sound) {
      await sound.pauseAsync();
      setIsPlaying(false);
    }
  };

  return (
    <View style={{ flexDirection: "row", alignItems: "center" }}>
      <TouchableOpacity
        style={{
          padding: 10,
          backgroundColor: Colors.primaryBlue,
          borderRadius: 25,
          marginRight: 10,
        }}
        onPress={isPlaying ? pause : play}
      >
        <Ionicons name={isPlaying ? "pause" : "play"} size={20} color="white" />
      </TouchableOpacity>

      <Text style={{ color: Colors.darkGray }}>Audio Evidence</Text>
    </View>
  );
};

interface EmergencyAlert {
  _id: string;
  triggerType: string;
  timestamp: string;
  location: {
    latitude: number;
    longitude: number;
    address: string;
  };
  safetyAssessment: {
    safety_score: number;
    risk_level: string;
  };
  status: string;
}

type TabType = 'emergency' | 'evidence';

export default function HistoryScreen() {
  const { user } = useAuth(); // Get user from auth context
  const [activeTab, setActiveTab] = useState<TabType>('evidence');
  const [emergencyHistory, setEmergencyHistory] = useState<EmergencyAlert[]>([]);
  const [evidenceHistory, setEvidenceHistory] = useState<EvidenceItem[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  // Get user ID from auth context
  const userId = user?._id || '';

  useEffect(() => {
    loadData();
  }, [userId]); // Reload when userId changes

  const loadData = async () => {
    setRefreshing(true);
    
    try {
      // Load evidence history
      const evidence = await evidenceService.getEvidence();
      setEvidenceHistory(evidence);

      // Load emergency history only if user ID is available
      if (userId) {
        const emergencies = await emergencyService.getEmergencyHistory(userId);
        const emergencyArray = Array.isArray(emergencies) ? emergencies : [];
        setEmergencyHistory(emergencyArray);
      } else {
        setEmergencyHistory([]);
      }
      
    } catch (error) {
      console.error('Failed to load history data:', error);
      setEmergencyHistory([]);
      setEvidenceHistory([]);
    }
    
    setRefreshing(false);
  };

  const handleRefresh = async () => {
    await loadData();
  };

  const deleteEvidence = async (evidenceId: string) => {
    Alert.alert(
      'Delete Evidence',
      'Are you sure you want to delete this evidence?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await evidenceService.deleteEvidence(evidenceId);
              await loadData();
              Alert.alert('Success', 'Evidence deleted successfully');
            } catch (error) {
              Alert.alert('Error', 'Failed to delete evidence');
            }
          }
        }
      ]
    );
  };

  const clearAllEvidence = async () => {
    if (evidenceHistory.length === 0) return;

    Alert.alert(
      'Clear All Evidence',
      `Are you sure you want to delete all ${evidenceHistory.length} evidence items?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear All',
          style: 'destructive',
          onPress: async () => {
            try {
              await evidenceService.clearAllEvidence();
              await loadData();
              Alert.alert('Success', 'All evidence cleared successfully');
            } catch (error) {
              Alert.alert('Error', 'Failed to clear evidence');
            }
          }
        }
      ]
    );
  };

  const getTriggerIcon = (triggerType: string) => {
    switch (triggerType) {
      case 'sos': return 'alert-circle';
      case 'shake': return 'phone-portrait';
      case 'voice': return 'mic';
      case 'manual': return 'hand-right';
      default: return 'warning';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return Colors.emergencyRed;
      case 'resolved': return Colors.successGreen;
      case 'cancelled': return Colors.gray;
      default: return Colors.warningOrange;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'active': return 'Active';
      case 'resolved': return 'Resolved';
      case 'cancelled': return 'Cancelled';
      default: return status;
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return {
      date: date.toLocaleDateString(),
      time: date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
  };

  // Render Emergency History Item
  const renderEmergencyItem = ({ item }: { item: EmergencyAlert }) => {
    const { date, time } = formatDate(item.timestamp);
    
    return (
      <View style={styles.emergencyItem}>
        <View style={styles.emergencyHeader}>
          <View style={styles.emergencyType}>
            <Ionicons 
              name={getTriggerIcon(item.triggerType)} 
              size={20} 
              color={Colors.emergencyRed} 
            />
            <Text style={styles.emergencyTitle}>
              {item.triggerType.toUpperCase()} Emergency
            </Text>
          </View>
          
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
            <Text style={styles.statusText}>{getStatusText(item.status)}</Text>
          </View>
        </View>

        <View style={styles.emergencyDetails}>
          <View style={styles.detailRow}>
            <Ionicons name="time" size={14} color={Colors.gray} />
            <Text style={styles.detailText}>{date} • {time}</Text>
          </View>
          
          {item.location?.address && (
            <View style={styles.detailRow}>
              <Ionicons name="location" size={14} color={Colors.gray} />
              <Text style={styles.detailText} numberOfLines={1}>
                {item.location.address}
              </Text>
            </View>
          )}
          
          {item.safetyAssessment && (
            <View style={styles.detailRow}>
              <Ionicons name="shield" size={14} color={Colors.gray} />
              <Text style={styles.detailText}>
                Safety: {item.safetyAssessment.safety_score}/100 • {item.safetyAssessment.risk_level}
              </Text>
            </View>
          )}
        </View>
      </View>
    );
  };

  // Render Evidence History Item
  const renderEvidenceItem = ({ item }: { item: EvidenceItem }) => (
    <View style={styles.evidenceItem}>
      <View style={styles.evidenceHeader}>
        <View style={styles.evidenceType}>
          <View style={[styles.typeIcon, 
            item.type === 'photo' ? styles.photoIcon : 
            item.type === 'audio' ? styles.audioIcon : 
            styles.videoIcon
          ]}>
            <Ionicons 
              name={
                item.type === 'photo' ? 'camera' : 
                item.type === 'audio' ? 'mic' : 
                'videocam'
              } 
              size={16} 
              color={Colors.white} 
            />
          </View>
          <Text style={styles.typeText}>
            {item.type.charAt(0).toUpperCase() + item.type.slice(1)} Evidence
          </Text>
        </View>
        
        <Text style={styles.timestamp}>
          {new Date(item.timestamp).toLocaleDateString()} • {new Date(item.timestamp).toLocaleTimeString()}
        </Text>
      </View>

      <View style={styles.evidenceContent}>
        {item.type === 'photo' ? (
          <Image source={{ uri: item.uri }} style={styles.evidenceImage} />
        ) : item.type === 'audio' ? (
          <AudioPlayer uri={item.uri} />
        ) : (
          <View style={styles.mediaPreview}>
            <Ionicons name="film" size={32} color={Colors.gray} />
            <Text style={styles.mediaText}>
              Video Recording
              {item.duration && ` • ${Math.round(item.duration / 1000)}s`}
            </Text>
          </View>
        )}
      </View>

      <View style={styles.evidenceActions}>
        <TouchableOpacity 
          style={styles.actionButton}
          onPress={() => console.log('View evidence:', item.id)}
        >
          <Ionicons name="eye" size={16} color={Colors.primaryBlue} />
          <Text style={[styles.actionText, { color: Colors.primaryBlue }]}>View</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.actionButton}
          onPress={() => deleteEvidence(item.id)}
        >
          <Ionicons name="trash" size={16} color={Colors.emergencyRed} />
          <Text style={[styles.actionText, { color: Colors.emergencyRed }]}>Delete</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const EmptyState = ({ type }: { type: TabType }) => (
    <View style={styles.emptyState}>
      <Ionicons 
        name={type === 'emergency' ? 'alert-circle' : 'document-text'} 
        size={64} 
        color={Colors.lightGray} 
      />
      <Text style={styles.emptyTitle}>
        {type === 'emergency' 
          ? userId ? 'No Emergency History' : 'Login Required'
          : 'No Evidence Collected'
        }
      </Text>
      <Text style={styles.emptyText}>
        {type === 'emergency' 
          ? userId 
            ? 'Emergency alerts will appear here when triggered'
            : 'Please log in to view emergency history'
          : 'Evidence you collect in Emergency Mode will appear here'
        }
      </Text>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>History</Text>
        <Text style={styles.subtitle}>
          {activeTab === 'emergency' 
            ? `${emergencyHistory.length} emergency alert${emergencyHistory.length !== 1 ? 's' : ''}`
            : `${evidenceHistory.length} evidence item${evidenceHistory.length !== 1 ? 's' : ''}`
          }
        </Text>

        {/* Tab Navigation */}
        <View style={styles.tabContainer}>
          <TouchableOpacity 
            style={[styles.tab, activeTab === 'emergency' && styles.activeTab]}
            onPress={() => setActiveTab('emergency')}
          >
            <Ionicons 
              name="alert-circle" 
              size={16} 
              color={activeTab === 'emergency' ? Colors.white : Colors.primaryBlue} 
            />
            <Text style={[styles.tabText, activeTab === 'emergency' && styles.activeTabText]}>
              Emergencies
            </Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.tab, activeTab === 'evidence' && styles.activeTab]}
            onPress={() => setActiveTab('evidence')}
          >
            <Ionicons 
              name="document-text" 
              size={16} 
              color={activeTab === 'evidence' ? Colors.white : Colors.primaryBlue} 
            />
            <Text style={[styles.tabText, activeTab === 'evidence' && styles.activeTabText]}>
              Evidence
            </Text>
          </TouchableOpacity>
        </View>

        {/* Clear Evidence Button (only for evidence tab) */}
        {activeTab === 'evidence' && evidenceHistory.length > 0 && (
          <TouchableOpacity style={styles.clearButton} onPress={clearAllEvidence}>
            <Ionicons name="trash" size={14} color={Colors.emergencyRed} />
            <Text style={styles.clearButtonText}>Clear All</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Content */}
      {activeTab === 'emergency' ? (
        emergencyHistory.length === 0 ? (
          <EmptyState type="emergency" />
        ) : (
          <FlatList
            data={emergencyHistory}
            renderItem={renderEmergencyItem}
            keyExtractor={(item) => item._id}
            refreshing={refreshing}
            onRefresh={handleRefresh}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
          />
        )
      ) : (
        evidenceHistory.length === 0 ? (
          <EmptyState type="evidence" />
        ) : (
          <FlatList
            data={evidenceHistory}
            renderItem={renderEvidenceItem}
            keyExtractor={(item) => item.id}
            refreshing={refreshing}
            onRefresh={handleRefresh}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
          />
        )
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    padding: 20,
    paddingTop: 60,
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.lightGray,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: Colors.darkGray,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: Colors.gray,
    marginBottom: 20,
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: 'rgba(0,122,255,0.1)',
    borderRadius: 12,
    padding: 4,
    marginBottom: 12,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    gap: 6,
  },
  activeTab: {
    backgroundColor: Colors.primaryBlue,
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.primaryBlue,
  },
  activeTabText: {
    color: Colors.white,
  },
  clearButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,59,48,0.1)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  clearButtonText: {
    color: Colors.emergencyRed,
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 4,
  },
  listContent: {
    padding: 16,
  },
  // Emergency Item Styles
  emergencyItem: {
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  emergencyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  emergencyType: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  emergencyTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.darkGray,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.white,
  },
  emergencyDetails: {
    gap: 6,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  detailText: {
    fontSize: 14,
    color: Colors.gray,
    flex: 1,
  },
  // Evidence Item Styles
  evidenceItem: {
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  evidenceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  evidenceType: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  typeIcon: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  photoIcon: {
    backgroundColor: '#4CAF50',
  },
  audioIcon: {
    backgroundColor: '#2196F3',
  },
  videoIcon: {
    backgroundColor: '#FF9800',
  },
  typeText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.darkGray,
  },
  timestamp: {
    fontSize: 12,
    color: Colors.gray,
  },
  evidenceContent: {
    marginBottom: 12,
  },
  evidenceImage: {
    width: '100%',
    height: 200,
    borderRadius: 8,
  },
  mediaPreview: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.background,
    padding: 16,
    borderRadius: 8,
  },
  mediaText: {
    fontSize: 14,
    color: Colors.gray,
    marginLeft: 12,
  },
  evidenceActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 16,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionText: {
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 4,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: Colors.darkGray,
    marginTop: 16,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 16,
    color: Colors.gray,
    textAlign: 'center',
    lineHeight: 22,
  },
});