import { Audio } from 'expo-av';

export class AudioService {
  private recording: Audio.Recording | null = null;
  private sound: Audio.Sound | null = null;

  async startRecording(): Promise<string | null> {
    try {
      await Audio.requestPermissionsAsync();
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
        staysActiveInBackground: true,
      });

      const { recording } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY
      );

      this.recording = recording;
      return null; // Success
    } catch (error) {
      console.error('Failed to start recording:', error);
      return 'Failed to start audio recording';
    }
  }

  async stopRecording(): Promise<string | null> {
    try {
      if (!this.recording) {
        return 'No active recording';
      }

      await this.recording.stopAndUnloadAsync();
      const uri = this.recording.getURI();
      this.recording = null;

      return uri;
    } catch (error) {
      console.error('Failed to stop recording:', error);
      return 'Failed to stop recording';
    }
  }

  async playSound(soundFile: any): Promise<string | null> {
    try {
      if (this.sound) {
        await this.sound.unloadAsync();
      }

      await Audio.setAudioModeAsync({
        allowsRecordingIOS: false,
        playsInSilentModeIOS: true,
        staysActiveInBackground: true,
      });

      const { sound } = await Audio.Sound.createAsync(soundFile);
      this.sound = sound;

      await sound.playAsync();
      return null;
    } catch (error) {
      console.error('Failed to play sound:', error);
      return 'Failed to play sound';
    }
  }

  async stopSound(): Promise<void> {
    try {
      if (this.sound) {
        await this.sound.stopAsync();
        await this.sound.unloadAsync();
        this.sound = null;
      }
    } catch (error) {
      console.error('Failed to stop sound:', error);
    }
  }

  async setVolume(volume: number): Promise<void> {
    try {
      if (this.sound) {
        await this.sound.setVolumeAsync(volume);
      }
    } catch (error) {
      console.error('Failed to set volume:', error);
    }
  }

  cleanup() {
    if (this.recording) {
      this.recording.stopAndUnloadAsync();
    }
    if (this.sound) {
      this.sound.unloadAsync();
    }
  }
}

export const audioService = new AudioService();