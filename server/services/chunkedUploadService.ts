/**
 * Chunked Upload Service
 * Handles large file uploads by splitting them into chunks and reassembling them
 */

import * as fs from "fs";
import * as path from "path";

const CHUNK_SIZE = 5 * 1024 * 1024; // 5MB chunks
const UPLOAD_DIR = path.join(process.cwd(), ".uploads");

// Ensure upload directory exists
if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

export interface ChunkUploadProgress {
  uploadId: string;
  fileName: string;
  totalChunks: number;
  uploadedChunks: number;
  percentComplete: number;
  estimatedTimeRemaining: number; // seconds
}

const uploadSessions = new Map<string, {
  fileName: string;
  totalSize: number;
  uploadedSize: number;
  chunks: Map<number, Buffer>;
  startTime: number;
  totalChunks: number;
}>();

/**
 * Initialize a chunked upload session
 */
export function initializeUpload(
  uploadId: string,
  fileName: string,
  totalSize: number
): ChunkUploadProgress {
  const totalChunks = Math.ceil(totalSize / CHUNK_SIZE);
  
  uploadSessions.set(uploadId, {
    fileName,
    totalSize,
    uploadedSize: 0,
    chunks: new Map(),
    startTime: Date.now(),
    totalChunks,
  });

  return {
    uploadId,
    fileName,
    totalChunks,
    uploadedChunks: 0,
    percentComplete: 0,
    estimatedTimeRemaining: 0,
  };
}

/**
 * Upload a single chunk
 */
export function uploadChunk(
  uploadId: string,
  chunkNumber: number,
  chunkData: Buffer
): ChunkUploadProgress {
  const session = uploadSessions.get(uploadId);
  if (!session) {
    throw new Error(`Upload session ${uploadId} not found`);
  }

  session.chunks.set(chunkNumber, chunkData);
  session.uploadedSize += chunkData.length;

  const uploadedChunks = session.chunks.size;
  const percentComplete = Math.round((uploadedChunks / session.totalChunks) * 100);
  
  // Calculate estimated time remaining
  const elapsedTime = (Date.now() - session.startTime) / 1000; // seconds
  const uploadSpeed = session.uploadedSize / elapsedTime; // bytes per second
  const remainingSize = session.totalSize - session.uploadedSize;
  const estimatedTimeRemaining = Math.ceil(remainingSize / uploadSpeed);

  return {
    uploadId,
    fileName: session.fileName,
    totalChunks: session.totalChunks,
    uploadedChunks,
    percentComplete,
    estimatedTimeRemaining,
  };
}

/**
 * Complete the upload and reassemble chunks
 */
export async function completeUpload(uploadId: string): Promise<Buffer> {
  const session = uploadSessions.get(uploadId);
  if (!session) {
    throw new Error(`Upload session ${uploadId} not found`);
  }

  if (session.chunks.size !== session.totalChunks) {
    throw new Error(
      `Incomplete upload: received ${session.chunks.size} chunks, expected ${session.totalChunks}`
    );
  }

  // Reassemble chunks in order
  const buffers: Buffer[] = [];
  for (let i = 0; i < session.totalChunks; i++) {
    const chunk = session.chunks.get(i);
    if (!chunk) {
      throw new Error(`Missing chunk ${i}`);
    }
    buffers.push(chunk);
  }

  const completeFile = Buffer.concat(buffers);

  // Clean up session
  uploadSessions.delete(uploadId);

  return completeFile;
}

/**
 * Cancel an upload session
 */
export function cancelUpload(uploadId: string): void {
  uploadSessions.delete(uploadId);
}

/**
 * Get upload progress
 */
export function getUploadProgress(uploadId: string): ChunkUploadProgress | null {
  const session = uploadSessions.get(uploadId);
  if (!session) {
    return null;
  }

  const uploadedChunks = session.chunks.size;
  const percentComplete = Math.round((uploadedChunks / session.totalChunks) * 100);
  
  const elapsedTime = (Date.now() - session.startTime) / 1000;
  const uploadSpeed = session.uploadedSize / elapsedTime;
  const remainingSize = session.totalSize - session.uploadedSize;
  const estimatedTimeRemaining = Math.ceil(remainingSize / uploadSpeed);

  return {
    uploadId,
    fileName: session.fileName,
    totalChunks: session.totalChunks,
    uploadedChunks,
    percentComplete,
    estimatedTimeRemaining,
  };
}
