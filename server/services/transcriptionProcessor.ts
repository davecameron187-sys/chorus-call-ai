import { getDb } from '../db';

export interface TranscriptionResult {
  text: string;
  language: string;
  segments?: Array<{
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

export async function processTranscription(
  whisperResult: TranscriptionResult,
  recordingId: number
) {
  const db = await getDb();
  if (!db) throw new Error('Database not available');

  try {
    const fullText = whisperResult.text || '';
    const language = whisperResult.language || 'en';

    // Extract key phrases (simple approach - can be enhanced with NLP)
    const keyPhrases = extractKeyPhrases(fullText);

    // Calculate word count and metrics
    const wordCount = fullText.split(/\s+/).length;
    const sentenceCount = fullText.split(/[.!?]+/).length;
    const averageWordsPerSentence = wordCount / sentenceCount;

    // Store transcription in database
    const transcriptionData = {
      recordingId,
      fullText,
      language,
      wordCount,
      sentenceCount,
      averageWordsPerSentence,
      keyPhrases: JSON.stringify(keyPhrases),
      segments: whisperResult.segments ? JSON.stringify(whisperResult.segments) : null,
    };

    console.log(`[Transcription] Processed ${wordCount} words in ${sentenceCount} sentences`);

    return {
      fullText,
      language,
      wordCount,
      sentenceCount,
      averageWordsPerSentence,
      keyPhrases,
    };
  } catch (error) {
    console.error(`[Transcription] Error processing transcription for recording ${recordingId}:`, error);
    throw error;
  }
}

function extractKeyPhrases(text: string): string[] {
  // Simple key phrase extraction - split by common delimiters and filter
  const words = text.toLowerCase().split(/[\s,;.!?]+/);
  
  // Filter out common stop words
  const stopWords = new Set([
    'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for',
    'of', 'with', 'by', 'from', 'is', 'are', 'was', 'were', 'be', 'been',
    'being', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would',
    'could', 'should', 'may', 'might', 'must', 'can', 'i', 'you', 'he',
    'she', 'it', 'we', 'they', 'what', 'which', 'who', 'when', 'where',
    'why', 'how', 'as', 'if', 'this', 'that', 'these', 'those'
  ]);

  const phrases = words
    .filter(word => word.length > 3 && !stopWords.has(word))
    .slice(0, 10); // Top 10 phrases

  return [...new Set(phrases)]; // Remove duplicates
}
