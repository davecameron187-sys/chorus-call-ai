import Queue from 'bull';
import { processRecording } from './recordingProcessor';

// Create job queue for processing recordings
export const recordingQueue = new Queue('recording-processing', {
  redis: {
    host: process.env.REDIS_HOST || '127.0.0.1',
    port: parseInt(process.env.REDIS_PORT || '6379'),
  },
  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 2000,
    },
    removeOnComplete: true,
  },
});

// Process jobs from the queue
recordingQueue.process(async (job) => {
  console.log(`[Job Queue] Processing recording: ${job.data.recordingId}`);
  
  try {
    const result = await processRecording(job.data.recordingId, job);
    console.log(`[Job Queue] Completed recording: ${job.data.recordingId}`);
    return result;
  } catch (error) {
    console.error(`[Job Queue] Error processing recording ${job.data.recordingId}:`, error);
    throw error;
  }
});

// Event listeners
recordingQueue.on('completed', (job) => {
  console.log(`[Job Queue] Job ${job.id} completed successfully`);
});

recordingQueue.on('failed', (job, err) => {
  console.error(`[Job Queue] Job ${job.id} failed:`, err.message);
});

recordingQueue.on('error', (error) => {
  console.error(`[Job Queue] Queue error:`, error);
});

// Add recording to processing queue
export async function queueRecordingForProcessing(recordingId: number) {
  try {
    const job = await recordingQueue.add(
      { recordingId },
      {
        jobId: `recording-${recordingId}`,
        priority: 1,
      }
    );
    console.log(`[Job Queue] Recording ${recordingId} queued with job ID: ${job.id}`);
    return job;
  } catch (error) {
    console.error(`[Job Queue] Failed to queue recording ${recordingId}:`, error);
    throw error;
  }
}

// Get job status
export async function getJobStatus(recordingId: number) {
  try {
    const job = await recordingQueue.getJob(`recording-${recordingId}`);
    if (!job) return null;
    
    const state = await job.getState();
    const progress = job.progress();
    
    return {
      id: job.id,
      state,
      progress,
      data: job.data,
    };
  } catch (error) {
    console.error(`[Job Queue] Failed to get job status for ${recordingId}:`, error);
    return null;
  }
}
