import { execSync } from 'child_process';
import { getDb } from '../db';

export async function processSentiment(
  fullText: string,
  recordingId: number
) {
  const db = await getDb();
  if (!db) throw new Error('Database not available');

  try {
    // Use Python with TextBlob for sentiment analysis
    const pythonScript = `
import json
from textblob import TextBlob

text = """${fullText.replace(/"/g, '\\"')}"""

# Analyze sentiment
blob = TextBlob(text)
polarity = blob.sentiment.polarity  # -1 to 1
subjectivity = blob.sentiment.subjectivity  # 0 to 1

# Determine sentiment label
if polarity > 0.1:
    sentiment = 'positive'
elif polarity < -0.1:
    sentiment = 'negative'
else:
    sentiment = 'neutral'

# Calculate emotional intensity (0 to 1)
emotional_intensity = abs(polarity)

result = {
    'overallSentiment': sentiment,
    'overallScore': round(polarity, 3),
    'subjectivity': round(subjectivity, 3),
    'emotionalIntensity': round(emotional_intensity, 3)
}

print(json.dumps(result))
`;

    console.log(`[Sentiment] Analyzing sentiment for recording ${recordingId}...`);
    
    // Execute Python script
    const result = execSync(`python3 -c "${pythonScript.replace(/"/g, '\\"')}"`, {
      encoding: 'utf-8',
    });

    const sentimentData = JSON.parse(result);

    console.log(`[Sentiment] Sentiment: ${sentimentData.overallSentiment} (${sentimentData.overallScore})`);
    console.log(`[Sentiment] Emotional Intensity: ${sentimentData.emotionalIntensity}`);

    return {
      recordingId,
      overallSentiment: sentimentData.overallSentiment,
      overallScore: sentimentData.overallScore,
      subjectivity: sentimentData.subjectivity,
      emotionalIntensity: sentimentData.emotionalIntensity,
      timestamp: new Date(),
    };
  } catch (error) {
    console.error(`[Sentiment] Error processing sentiment for recording ${recordingId}:`, error);
    throw error;
  }
}

// Analyze sentiment by segments (for more granular analysis)
export async function analyzeSentimentSegments(segments: string[]): Promise<Array<{
  segment: string;
  sentiment: string;
  score: number;
}>> {
  try {
    const results = [];

    for (const segment of segments) {
      const pythonScript = `
import json
from textblob import TextBlob

text = """${segment.replace(/"/g, '\\"')}"""
blob = TextBlob(text)
polarity = blob.sentiment.polarity

if polarity > 0.1:
    sentiment = 'positive'
elif polarity < -0.1:
    sentiment = 'negative'
else:
    sentiment = 'neutral'

result = {
    'sentiment': sentiment,
    'score': round(polarity, 3)
}

print(json.dumps(result))
`;

      const result = execSync(`python3 -c "${pythonScript.replace(/"/g, '\\"')}"`, {
        encoding: 'utf-8',
      });

      const data = JSON.parse(result);
      results.push({
        segment: segment.substring(0, 50) + '...',
        sentiment: data.sentiment,
        score: data.score,
      });
    }

    return results;
  } catch (error) {
    console.error(`[Sentiment] Error analyzing segments:`, error);
    return [];
  }
}
