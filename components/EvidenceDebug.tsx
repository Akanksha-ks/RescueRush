import React, { useEffect, useState } from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { EvidenceItem, evidenceService } from '../services/evidence';

export default function EvidenceDebug() {
  const [evidence, setEvidence] = useState<EvidenceItem[]>([]);

  const loadEvidence = async () => {
    const items = await evidenceService.getEvidence();
    setEvidence(items);
  };

  const clearEvidence = async () => {
    await evidenceService.clearAllEvidence();
    await loadEvidence();
  };

  const debugStorage = async () => {
    // ✅ FIXED: Use the correct method name
    await evidenceService.debugEvidenceStorage();
  };

  const addTestVideo = async () => {
    // ✅ ADDED: Test method to add video evidence
    await evidenceService.addTestVideoEvidence();
    await loadEvidence();
  };

  useEffect(() => {
    loadEvidence();
  }, []);

  return (
    <View style={{ padding: 16, backgroundColor: '#f5f5f5' }}>
      <Text style={{ fontSize: 18, fontWeight: 'bold', marginBottom: 10 }}>
        Evidence Debug ({evidence.length} items)
      </Text>
      
      <View style={{ flexDirection: 'row', gap: 10, marginBottom: 10, flexWrap: 'wrap' }}>
        <TouchableOpacity 
          style={{ backgroundColor: '#007AFF', padding: 10, borderRadius: 5 }}
          onPress={loadEvidence}
        >
          <Text style={{ color: 'white', fontSize: 12 }}>Refresh</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={{ backgroundColor: '#FF3B30', padding: 10, borderRadius: 5 }}
          onPress={clearEvidence}
        >
          <Text style={{ color: 'white', fontSize: 12 }}>Clear All</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={{ backgroundColor: '#34C759', padding: 10, borderRadius: 5 }}
          onPress={debugStorage}
        >
          <Text style={{ color: 'white', fontSize: 12 }}>Debug Storage</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={{ backgroundColor: '#8E44AD', padding: 10, borderRadius: 5 }}
          onPress={addTestVideo}
        >
          <Text style={{ color: 'white', fontSize: 12 }}>Test Video</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={{ maxHeight: 200 }}>
        {evidence.map((item) => (
          <View key={item.id} style={{ 
            padding: 8, 
            marginBottom: 5, 
            backgroundColor: 'white',
            borderRadius: 5,
            borderLeftWidth: 4,
            borderLeftColor: 
              item.type === 'photo' ? '#4CAF50' : 
              item.type === 'audio' ? '#2196F3' : '#FF9800'
          }}>
            <Text style={{ fontWeight: 'bold' }}>
              {item.type.toUpperCase()}: {item.fileName}
            </Text>
            <Text style={{ fontSize: 12, color: '#666' }}>
              {item.timestamp.toLocaleString()}
            </Text>
            <Text style={{ fontSize: 10, color: '#999' }} numberOfLines={1}>
              {item.uri}
            </Text>
          </View>
        ))}
        
        {evidence.length === 0 && (
          <Text style={{ textAlign: 'center', color: '#666', marginTop: 20 }}>
            No evidence collected yet
          </Text>
        )}
      </ScrollView>
    </View>
  );
}