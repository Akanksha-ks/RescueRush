import AsyncStorage from '@react-native-async-storage/async-storage';

export interface EvidenceItem {
  id: string;
  type: 'photo' | 'audio';
  uri: string;
  timestamp: Date;
  fileName: string;
  size?: number;
  duration?: number;
}

class EvidenceService {
  private readonly STORAGE_KEY = 'emergency_evidence';

  async saveEvidence(type: 'photo' | 'audio', uri: string, duration?: number): Promise<EvidenceItem> {
    try {
      console.log(`💾 Saving evidence to storage: ${type} - ${uri}`);
      
      const evidenceItem: EvidenceItem = {
        id: this.generateId(),
        type,
        uri,
        timestamp: new Date(),
        fileName: this.generateFileName(type),
        duration
      };

      // Get existing evidence
      const existingEvidence = await this.getEvidence();
      console.log(`📥 Found ${existingEvidence.length} existing evidence items`);
      
      // Add new evidence to the beginning
      const updatedEvidence = [evidenceItem, ...existingEvidence];
      
      // Save to storage (keep only last 50 items)
      const limitedEvidence = updatedEvidence.slice(0, 50);
      
      await AsyncStorage.setItem(this.STORAGE_KEY, JSON.stringify(limitedEvidence));

      console.log(`✅ Evidence saved successfully: ${evidenceItem.id}`);
      console.log(`📊 Total evidence items now: ${limitedEvidence.length}`);
      
      // Verify it was saved
      const verifyEvidence = await this.getEvidence();
      console.log(`🔍 Verification: ${verifyEvidence.length} items in storage`);
      
      return evidenceItem;

    } catch (error) {
      console.error('❌ Failed to save evidence:', error);
      throw new Error('Failed to save evidence');
    }
  }

  async getEvidence(): Promise<EvidenceItem[]> {
    try {
      const evidenceJson = await AsyncStorage.getItem(this.STORAGE_KEY);
      console.log(`📥 Loading evidence from storage: ${evidenceJson ? 'Found' : 'Empty'}`);
      
      if (!evidenceJson) {
        console.log('📭 No evidence found in storage');
        return [];
      }

      const evidence = JSON.parse(evidenceJson);
      
      // Convert timestamp strings back to Date objects
      const parsedEvidence = evidence.map((item: any) => ({
        ...item,
        timestamp: new Date(item.timestamp)
      }));

      console.log(`📋 Loaded ${parsedEvidence.length} evidence items:`);
      parsedEvidence.forEach((item: EvidenceItem) => {
        console.log(`   - ${item.type}: ${item.fileName} (${item.timestamp})`);
      });

      return parsedEvidence;

    } catch (error) {
      console.error('❌ Failed to get evidence:', error);
      return [];
    }
  }

  async deleteEvidence(evidenceId: string): Promise<void> {
    try {
      const evidence = await this.getEvidence();
      const filteredEvidence = evidence.filter(item => item.id !== evidenceId);
      
      await AsyncStorage.setItem(this.STORAGE_KEY, JSON.stringify(filteredEvidence));
      console.log(`🗑️ Evidence deleted: ${evidenceId}`);

    } catch (error) {
      console.error('Failed to delete evidence:', error);
      throw new Error('Failed to delete evidence');
    }
  }

  async clearAllEvidence(): Promise<void> {
    try {
      await AsyncStorage.removeItem(this.STORAGE_KEY);
      console.log('🗑️ All evidence cleared');
    } catch (error) {
      console.error('Failed to clear evidence:', error);
      throw new Error('Failed to clear evidence');
    }
  }

  private generateId(): string {
    return `evidence_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private generateFileName(type: 'photo' | 'audio'): string {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const extensions = {
      photo: 'jpg',
      audio: 'm4a'
    };
    return `evidence_${type}_${timestamp}.${extensions[type]}`;
  }

  // Debug evidence storage
  async debugEvidenceStorage(): Promise<void> {
    try {
      console.log('🔍 === EVIDENCE STORAGE DEBUG ===');
      
      const allKeys = await AsyncStorage.getAllKeys();
      console.log('📋 All AsyncStorage keys:', allKeys);
      
      const evidenceJson = await AsyncStorage.getItem(this.STORAGE_KEY);
      console.log('🔍 Evidence storage content:', evidenceJson);
      
      if (evidenceJson) {
        const evidence = JSON.parse(evidenceJson);
        console.log(`📊 Evidence items: ${evidence.length}`);
        evidence.forEach((item: any, index: number) => {
          console.log(`   ${index + 1}. ${item.type}: ${item.fileName} (${item.id})`);
          console.log(`      URI: ${item.uri}`);
          console.log(`      Time: ${new Date(item.timestamp).toLocaleString()}`);
        });
      } else {
        console.log('📭 No evidence found in storage');
      }
      
      console.log('🔍 === END DEBUG ===');
    } catch (error) {
      console.error('❌ Debug evidence storage error:', error);
    }
  }

  // Get evidence by type
  async getEvidenceByType(type: 'photo' | 'audio'): Promise<EvidenceItem[]> {
    try {
      const allEvidence = await this.getEvidence();
      const filtered = allEvidence.filter(item => item.type === type);
      console.log(`📊 Found ${filtered.length} ${type} evidence items`);
      return filtered;
    } catch (error) {
      console.error('Failed to get evidence by type:', error);
      return [];
    }
  }

  // Get recent evidence (last N items)
  async getRecentEvidence(limit: number = 10): Promise<EvidenceItem[]> {
    try {
      const allEvidence = await this.getEvidence();
      return allEvidence.slice(0, limit);
    } catch (error) {
      console.error('Failed to get recent evidence:', error);
      return [];
    }
  }

  // Get evidence count
  async getEvidenceCount(): Promise<number> {
    try {
      const evidence = await this.getEvidence();
      return evidence.length;
    } catch (error) {
      console.error('Failed to get evidence count:', error);
      return 0;
    }
  }
}

export const evidenceService = new EvidenceService();