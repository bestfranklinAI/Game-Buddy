// VoiceConfiguration.ts - Contract for voice feedback settings
export interface VoiceConfiguration {
  selectedVoice: string; // Voice identifier (e.g., from Web Speech API)
  rate: number; // Speech rate (0.5-2.0)
  pitch: number; // Pitch level (0-2.0)
  volume: number; // Volume (0-1.0)
}

// Validation functions
export const validateVoiceConfiguration = (config: Partial<VoiceConfiguration>): boolean => {
  return (
    (config.rate === undefined || (config.rate >= 0.5 && config.rate <= 2.0)) &&
    (config.pitch === undefined || (config.pitch >= 0 && config.pitch <= 2.0)) &&
    (config.volume === undefined || (config.volume >= 0 && config.volume <= 1.0))
  );
};

// Helper for speech synthesis
export const createSpeechSynthesisUtterance = (config: VoiceConfiguration, text: string): SpeechSynthesisUtterance => {
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.voice = speechSynthesis.getVoices().find(v => v.name === config.selectedVoice) || null;
  utterance.rate = config.rate;
  utterance.pitch = config.pitch;
  utterance.volume = config.volume;
  return utterance;
};