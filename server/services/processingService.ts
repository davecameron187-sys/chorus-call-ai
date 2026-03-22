import { spawn } from "child_process";
import { promises as fs } from "fs";
import path from "path";

/**
 * Transcription result from Whisper
 */
export interface TranscriptionResult {
  text: string;
  language: string;
  segments: Array<{
    id: number;
    seek: number;
    start: number;
    end: number;
    text: string;
    tokens: number[];
    temperature: number;
    avg_logprob: number;
    compression_ratio: number;
    no_speech_prob: number;
  }>;
}

/**
 * Sentiment analysis result
 */
export interface SentimentResult {
  overallSentiment: "positive" | "negative" | "neutral";
  overallScore: number;
  speakerSentiments: Array<{
    speaker: string;
    sentiment: "positive" | "negative" | "neutral";
    score: number;
  }>;
  emotionalIntensity: number;
}

/**
 * Engagement heatmap result
 */
export interface EngagementResult {
  speakers: Array<{
    name: string;
    totalSpeakingTime: number;
    speakingPercentage: number;
    interruptions: number;
  }>;
  engagementScore: number;
  silencePeriods: number;
  interruptionCount: number;
}

/**
 * Inclusivity metrics result
 */
export interface InclusivityResult {
  totalSpeakers: number;
  voiceEquityScore: number;
  inclusivityScore: number;
  dominantSpeakers: string[];
  quietParticipants: string[];
  recommendations: string[];
}

/**
 * Transcribe audio file using Whisper
 */
export async function transcribeAudio(
  audioPath: string,
  language?: string
): Promise<TranscriptionResult> {
  return new Promise((resolve, reject) => {
    const args = [
      audioPath,
      "--output_format",
      "json",
      "--output_dir",
      path.dirname(audioPath),
    ];

    if (language) {
      args.push("--language", language);
    }

    const whisper = spawn("whisper", args);
    let output = "";
    let error = "";

    whisper.stdout.on("data", (data) => {
      output += data.toString();
    });

    whisper.stderr.on("data", (data) => {
      error += data.toString();
    });

    whisper.on("close", async (code) => {
      if (code !== 0) {
        reject(new Error(`Whisper failed: ${error}`));
        return;
      }

      try {
        // Read the generated JSON file
        const jsonPath = audioPath.replace(/\.[^.]+$/, ".json");
        const jsonContent = await fs.readFile(jsonPath, "utf-8");
        const result = JSON.parse(jsonContent);
        resolve(result);
      } catch (err) {
        reject(err);
      }
    });
  });
}

/**
 * Analyze sentiment using TextBlob
 */
export async function analyzeSentiment(
  transcriptionText: string,
  segments: any[]
): Promise<SentimentResult> {
  return new Promise((resolve, reject) => {
    const pythonScript = `
import json
import sys
from textblob import TextBlob

text = '''${transcriptionText.replace(/'/g, "\\'")}'''
segments = ${JSON.stringify(segments)}

# Overall sentiment
blob = TextBlob(text)
overall_polarity = blob.sentiment.polarity  # -1 to 1
overall_sentiment = "positive" if overall_polarity > 0.1 else "negative" if overall_polarity < -0.1 else "neutral"

# Segment-level sentiment
speaker_sentiments = []
for segment in segments:
  segment_text = segment.get('text', '')
  if segment_text:
    segment_blob = TextBlob(segment_text)
    polarity = segment_blob.sentiment.polarity
    sentiment = "positive" if polarity > 0.1 else "negative" if polarity < -0.1 else "neutral"
    speaker_sentiments.append({
      "speaker": f"Speaker {segment.get('id', 0)}",
      "sentiment": sentiment,
      "score": round(polarity, 2)
    })

# Emotional intensity (subjectivity)
emotional_intensity = round(blob.sentiment.subjectivity, 2)

result = {
  "overallSentiment": overall_sentiment,
  "overallScore": round(overall_polarity, 2),
  "speakerSentiments": speaker_sentiments,
  "emotionalIntensity": emotional_intensity
}

print(json.dumps(result))
`;

    const python = spawn("python3", ["-c", pythonScript]);
    let output = "";
    let error = "";

    python.stdout.on("data", (data) => {
      output += data.toString();
    });

    python.stderr.on("data", (data) => {
      error += data.toString();
    });

    python.on("close", (code) => {
      if (code !== 0) {
        reject(new Error(`Sentiment analysis failed: ${error}`));
        return;
      }

      try {
        const result = JSON.parse(output);
        resolve(result);
      } catch (err) {
        reject(err);
      }
    });
  });
}

/**
 * Analyze engagement patterns using audio analysis
 */
export async function analyzeEngagement(
  audioPath: string,
  segments: any[]
): Promise<EngagementResult> {
  return new Promise((resolve, reject) => {
    const pythonScript = `
import json
import librosa
import numpy as np

audio_path = '''${audioPath}'''
segments = ${JSON.stringify(segments)}

try:
  # Load audio
  y, sr = librosa.load(audio_path, sr=None)
  duration = librosa.get_duration(y=y, sr=sr)
  
  # Detect silence (low energy frames)
  S = librosa.feature.melspectrogram(y=y, sr=sr)
  S_db = librosa.power_to_db(S, ref=np.max)
  energy = np.mean(S_db, axis=0)
  
  # Threshold for silence
  threshold = np.mean(energy) - np.std(energy)
  silent_frames = np.sum(energy < threshold)
  silence_percentage = (silent_frames / len(energy)) * 100
  
  # Speaker analysis from segments
  speakers = {}
  for segment in segments:
    speaker_id = f"Speaker {segment.get('id', 0)}"
    start = segment.get('start', 0)
    end = segment.get('end', 0)
    duration_segment = end - start
    
    if speaker_id not in speakers:
      speakers[speaker_id] = {"total_time": 0, "interruptions": 0}
    speakers[speaker_id]["total_time"] += duration_segment
  
  # Calculate speaking percentages
  total_speaking_time = sum(s["total_time"] for s in speakers.values())
  speaker_list = []
  for speaker, data in speakers.items():
    percentage = (data["total_time"] / total_speaking_time * 100) if total_speaking_time > 0 else 0
    speaker_list.append({
      "name": speaker,
      "totalSpeakingTime": round(data["total_time"], 2),
      "speakingPercentage": round(percentage, 2),
      "interruptions": data["interruptions"]
    })
  
  # Calculate engagement score (inverse of silence percentage)
  engagement_score = max(0, min(1, (100 - silence_percentage) / 100))
  
  result = {
    "speakers": speaker_list,
    "engagementScore": round(engagement_score, 2),
    "silencePeriods": int(silent_frames),
    "interruptionCount": 0
  }
  
  print(json.dumps(result))
except Exception as e:
  print(json.dumps({"error": str(e)}))
`;

    const python = spawn("python3", ["-c", pythonScript]);
    let output = "";
    let error = "";

    python.stdout.on("data", (data) => {
      output += data.toString();
    });

    python.stderr.on("data", (data) => {
      error += data.toString();
    });

    python.on("close", (code) => {
      if (code !== 0) {
        reject(new Error(`Engagement analysis failed: ${error}`));
        return;
      }

      try {
        const result = JSON.parse(output);
        if (result.error) {
          reject(new Error(result.error));
        } else {
          resolve(result);
        }
      } catch (err) {
        reject(err);
      }
    });
  });
}

/**
 * Calculate inclusivity metrics
 */
export async function calculateInclusivityMetrics(
  engagementData: EngagementResult
): Promise<InclusivityResult> {
  const speakers = engagementData.speakers;
  const totalSpeakers = speakers.length;

  // Calculate voice equity score (how evenly distributed speaking time is)
  const speakingPercentages = speakers.map((s) => s.speakingPercentage);
  const idealPercentage = 100 / totalSpeakers;
  const deviations = speakingPercentages.map(
    (p) => Math.abs(p - idealPercentage)
  );
  const avgDeviation = deviations.reduce((a, b) => a + b, 0) / totalSpeakers;
  const voiceEquityScore = Math.max(0, 1 - avgDeviation / 100);

  // Identify dominant speakers (>40% speaking time)
  const dominantSpeakers = speakers
    .filter((s) => s.speakingPercentage > 40)
    .map((s) => s.name);

  // Identify quiet participants (<10% speaking time)
  const quietParticipants = speakers
    .filter((s) => s.speakingPercentage < 10)
    .map((s) => s.name);

  // Generate recommendations
  const recommendations: string[] = [];
  if (dominantSpeakers.length > 0) {
    recommendations.push(
      `${dominantSpeakers.join(", ")} dominated the conversation. Encourage more participation from others.`
    );
  }
  if (quietParticipants.length > 0) {
    recommendations.push(
      `${quietParticipants.join(", ")} had minimal speaking time. Consider asking for their input.`
    );
  }
  if (engagementData.interruptionCount > 5) {
    recommendations.push(
      `High interruption rate detected. Consider establishing speaking guidelines.`
    );
  }
  if (voiceEquityScore < 0.5) {
    recommendations.push(
      `Voice equity is low. Work on creating a more balanced discussion.`
    );
  }

  // Calculate overall inclusivity score
  const inclusivityScore =
    voiceEquityScore * 0.7 +
    (1 - Math.min(quietParticipants.length / totalSpeakers, 1)) * 0.3;

  return {
    totalSpeakers,
    voiceEquityScore: Math.round(voiceEquityScore * 100) / 100,
    inclusivityScore: Math.round(inclusivityScore * 100) / 100,
    dominantSpeakers,
    quietParticipants,
    recommendations,
  };
}
