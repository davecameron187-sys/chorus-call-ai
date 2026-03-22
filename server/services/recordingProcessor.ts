import { getDb } from '../db';
import { storageGet } from '../storage';
import { transcribeAudio } from '../_core/voiceTranscription';
import { processTranscription } from './transcriptionProcessor';
import { processSentiment } from './sentimentProcessor';
import { processEngagement } from './engagementProcessor';
import { processInclusivity } from './inclusivityProcessor';
import type Queue from 'bull';

export async function processRecording(recordingId: number, job?: any) {
  const db = await getDb();
  if (!db) throw new Error('Database not available');

  try {
    // Update status to processing
    console.log(`[Processor] Starting processing for recording ${recordingId}`);
    
    // Get recording from database
    const recordings = await db.query.recordings.findMany({
      where: (r) => r.id === recordingId,
    });

    if (!recordings || recordings.length === 0) {
      throw new Error(`Recording ${recordingId} not found`);
    }

    const recording = recordings[0];
    
    // Get file from S3
    console.log(`[Processor] Fetching file from S3: ${recording.s3Key}`);
    const { url: fileUrl } = await storageGet(recording.s3Key);

    // Step 1: Transcription
    console.log(`[Processor] Step 1/4: Transcribing audio...`);
    if (job) job.progress(25);
    
    const transcriptionResult = await transcribeAudio({
      audioUrl: fileUrl,
      language: 'en',
    });

    const transcriptionData = await processTranscription(transcriptionResult, recordingId);
    console.log(`[Processor] Transcription complete: ${transcriptionData.fullText.substring(0, 100)}...`);

    // Step 2: Sentiment Analysis
    console.log(`[Processor] Step 2/4: Analyzing sentiment...`);
    if (job) job.progress(50);
    
    const sentimentData = await processSentiment(transcriptionData.fullText, recordingId);
    console.log(`[Processor] Sentiment: ${sentimentData.overallSentiment} (${sentimentData.overallScore})`);

    // Step 3: Engagement Heatmap
    console.log(`[Processor] Step 3/4: Analyzing engagement...`);
    if (job) job.progress(75);
    
    const engagementData = await processEngagement(fileUrl, recordingId);
    console.log(`[Processor] Engagement score: ${engagementData.engagementScore}`);

    // Step 4: Inclusivity Metrics
    console.log(`[Processor] Step 4/4: Calculating inclusivity metrics...`);
    if (job) job.progress(90);
    
    const inclusivityData = await processInclusivity(
      engagementData.speakers,
      transcriptionData.fullText,
      recordingId
    );
    console.log(`[Processor] Inclusivity score: ${inclusivityData.inclusivityScore}`);

    // Update recording status to completed
    console.log(`[Processor] Updating recording status to completed`);
    // This would be done via database update in production
    
    if (job) job.progress(100);
    
    console.log(`[Processor] ✅ Recording ${recordingId} processing complete!`);
    
    return {
      recordingId,
      transcription: transcriptionData,
      sentiment: sentimentData,
      engagement: engagementData,
      inclusivity: inclusivityData,
      status: 'completed',
    };
  } catch (error) {
    console.error(`[Processor] Error processing recording ${recordingId}:`, error);
    throw error;
  }
}
