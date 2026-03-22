import { getDb } from '../db';

export interface Speaker {
  name: string;
  speakingPercentage: number;
}

export async function processInclusivity(
  speakers: Speaker[],
  fullText: string,
  recordingId: number
) {
  const db = await getDb();
  if (!db) throw new Error('Database not available');

  try {
    console.log(`[Inclusivity] Analyzing inclusivity for recording ${recordingId}...`);

    // Calculate voice equity score
    const voiceEquityScore = calculateVoiceEquity(speakers);

    // Analyze interruption patterns (simple heuristic)
    const interruptionScore = analyzeInterruptions(fullText, speakers.length);

    // Calculate inclusivity score (combination of voice equity and interruption patterns)
    const inclusivityScore = (voiceEquityScore + (1 - interruptionScore)) / 2;

    // Generate recommendations
    const recommendations = generateRecommendations(
      voiceEquityScore,
      interruptionScore,
      speakers
    );

    console.log(`[Inclusivity] Voice Equity Score: ${voiceEquityScore}`);
    console.log(`[Inclusivity] Inclusivity Score: ${inclusivityScore}`);
    console.log(`[Inclusivity] Recommendations: ${recommendations.length} items`);

    return {
      recordingId,
      voiceEquityScore,
      interruptionScore,
      inclusivityScore,
      speakerCount: speakers.length,
      speakers,
      recommendations,
      timestamp: new Date(),
    };
  } catch (error) {
    console.error(`[Inclusivity] Error processing inclusivity for recording ${recordingId}:`, error);
    throw error;
  }
}

// Calculate voice equity score (0 to 1)
// Higher score = more equal distribution of speaking time
function calculateVoiceEquity(speakers: Speaker[]): number {
  if (speakers.length === 0) return 0;
  if (speakers.length === 1) return 1; // Single speaker = perfect equity

  // Calculate Gini coefficient (measure of inequality)
  const percentages = speakers.map(s => s.speakingPercentage);
  const mean = percentages.reduce((a, b) => a + b, 0) / percentages.length;
  
  const deviations = percentages.map(p => Math.abs(p - mean));
  const avgDeviation = deviations.reduce((a, b) => a + b, 0) / deviations.length;
  
  // Normalize: perfect equity = 100%, worst case = 0%
  const maxDeviation = 100 - (100 / speakers.length);
  const voiceEquity = Math.max(0, 1 - (avgDeviation / maxDeviation));

  return Math.min(1, Math.max(0, voiceEquity));
}

// Analyze interruption patterns (simple heuristic)
function analyzeInterruptions(fullText: string, speakerCount: number): number {
  if (speakerCount <= 1) return 0;

  // Count sentence fragments and overlaps (heuristic)
  const sentences = fullText.split(/[.!?]+/).filter(s => s.trim().length > 0);
  const fragmentedSentences = sentences.filter(s => s.trim().length < 20).length;
  const fragmentRatio = fragmentedSentences / Math.max(1, sentences.length);

  // Higher fragmentation = more interruptions
  return Math.min(1, fragmentRatio);
}

// Generate recommendations for improving inclusivity
function generateRecommendations(
  voiceEquityScore: number,
  interruptionScore: number,
  speakers: Speaker[]
): string[] {
  const recommendations: string[] = [];

  // Voice equity recommendations
  if (voiceEquityScore < 0.5) {
    recommendations.push(
      "Consider implementing a structured speaking format to ensure all participants have equal time."
    );
    
    // Find dominant speaker
    const dominantSpeaker = speakers.reduce((prev, current) =>
      prev.speakingPercentage > current.speakingPercentage ? prev : current
    );
    
    recommendations.push(
      `${dominantSpeaker.name} dominated the conversation (${dominantSpeaker.speakingPercentage}%). Encourage quieter participants to share.`
    );
  } else if (voiceEquityScore < 0.7) {
    recommendations.push(
      "Good voice distribution, but there's room for improvement. Encourage more balanced participation."
    );
  } else {
    recommendations.push(
      "Excellent voice equity! All participants had roughly equal speaking time."
    );
  }

  // Interruption recommendations
  if (interruptionScore > 0.4) {
    recommendations.push(
      "Multiple interruptions detected. Implement a 'no interruption' policy or use a talking stick approach."
    );
  } else if (interruptionScore > 0.2) {
    recommendations.push(
      "Some interruptions detected. Remind participants to let others finish their thoughts."
    );
  } else {
    recommendations.push(
      "Great turn-taking! Participants listened to each other without interrupting."
    );
  }

  // Speaker count recommendations
  if (speakers.length > 5) {
    recommendations.push(
      "With many participants, consider using breakout rooms or smaller discussion groups for better engagement."
    );
  } else if (speakers.length === 1) {
    recommendations.push(
      "Only one speaker detected. Encourage more participants to contribute their perspectives."
    );
  }

  return recommendations;
}
