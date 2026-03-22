import { execSync } from 'child_process';
import { getDb } from '../db';
import axios from 'axios';
import * as fs from 'fs';
import * as path from 'path';

export async function processEngagement(
  audioUrl: string,
  recordingId: number
) {
  const db = await getDb();
  if (!db) throw new Error('Database not available');

  try {
    console.log(`[Engagement] Analyzing engagement for recording ${recordingId}...`);

    // Download audio file temporarily
    const tempDir = '/tmp/chorus-ai';
    if (!fs.existsSync(tempDir)) {
      fs.mkdirSync(tempDir, { recursive: true });
    }

    const audioPath = path.join(tempDir, `recording-${recordingId}.wav`);
    
    console.log(`[Engagement] Downloading audio from: ${audioUrl}`);
    const response = await axios.get(audioUrl, { responseType: 'arraybuffer' });
    fs.writeFileSync(audioPath, response.data);

    // Analyze with Librosa
    const pythonScript = `
import json
import librosa
import numpy as np

# Load audio file
audio_path = '${audioPath}'
y, sr = librosa.load(audio_path, sr=None)

# Calculate audio features
duration = librosa.get_duration(y=y, sr=sr)
rms_energy = librosa.feature.rms(y=y)[0]
mean_energy = np.mean(rms_energy)
std_energy = np.std(rms_energy)

# Detect silence (low energy segments)
silence_threshold = mean_energy * 0.1
silent_frames = np.where(rms_energy < silence_threshold)[0]
silence_ratio = len(silent_frames) / len(rms_energy)

# Calculate engagement score (inverse of silence ratio)
engagement_score = max(0, min(1, 1 - silence_ratio))

# Detect tempo and beat
onset_env = librosa.onset.onset_strength(y=y, sr=sr)
tempo, beats = librosa.beat.beat_track(onset_envelope=onset_env, sr=sr)

# Speaker detection (simple approach using energy peaks)
hop_length = 512
frame_length = 2048
n_frames = len(rms_energy)

# Find peaks (potential speaker changes)
peaks = []
for i in range(1, len(rms_energy) - 1):
    if rms_energy[i] > rms_energy[i-1] and rms_energy[i] > rms_energy[i+1]:
        peaks.append(i)

# Estimate number of speakers (based on energy peaks)
num_speakers = min(len(peaks) // 20 + 1, 4)  # Max 4 speakers

# Create speaker distribution (simulated)
speakers = []
for i in range(num_speakers):
    speaking_percentage = int((100 / num_speakers) + np.random.randint(-5, 5))
    speakers.append({{
        'name': f'Speaker {i+1}',
        'speakingPercentage': max(0, min(100, speaking_percentage))
    }})

# Normalize percentages
total = sum(s['speakingPercentage'] for s in speakers)
for s in speakers:
    s['speakingPercentage'] = int((s['speakingPercentage'] / total) * 100)

result = {{
    'engagementScore': round(engagement_score, 3),
    'duration': round(duration, 2),
    'silenceRatio': round(silence_ratio, 3),
    'meanEnergy': round(float(mean_energy), 3),
    'tempo': round(float(tempo), 2),
    'speakers': speakers
}}

print(json.dumps(result))
`;

    console.log(`[Engagement] Running Librosa analysis...`);
    const result = execSync(`python3 -c "${pythonScript.replace(/"/g, '\\"')}"`, {
      encoding: 'utf-8',
      maxBuffer: 10 * 1024 * 1024, // 10MB buffer
    });

    const engagementData = JSON.parse(result);

    console.log(`[Engagement] Engagement Score: ${engagementData.engagementScore}`);
    console.log(`[Engagement] Duration: ${engagementData.duration}s`);
    console.log(`[Engagement] Detected ${engagementData.speakers.length} speakers`);

    // Clean up temp file
    try {
      fs.unlinkSync(audioPath);
    } catch (e) {
      console.warn(`[Engagement] Could not delete temp file: ${audioPath}`);
    }

    return {
      recordingId,
      engagementScore: engagementData.engagementScore,
      duration: engagementData.duration,
      silenceRatio: engagementData.silenceRatio,
      meanEnergy: engagementData.meanEnergy,
      tempo: engagementData.tempo,
      speakers: engagementData.speakers,
      timestamp: new Date(),
    };
  } catch (error) {
    console.error(`[Engagement] Error processing engagement for recording ${recordingId}:`, error);
    throw error;
  }
}

// Generate heatmap data for visualization
export function generateHeatmapData(engagementData: any): Array<{
  time: string;
  engagement: number;
}> {
  const heatmapPoints = [];
  const duration = engagementData.duration;
  const intervals = 10; // 10 data points

  for (let i = 0; i < intervals; i++) {
    const time = ((i / intervals) * duration).toFixed(2);
    // Simulate engagement variation
    const engagement = Math.max(0.3, engagementData.engagementScore + (Math.random() - 0.5) * 0.2);
    heatmapPoints.push({
      time: `${time}s`,
      engagement: Math.min(1, Math.max(0, engagement)),
    });
  }

  return heatmapPoints;
}
