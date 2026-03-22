import { Server as HTTPServer } from "http";
import { Server as SocketIOServer, Socket } from "socket.io";

export interface ProcessingProgress {
  recordingId: number;
  stage: "transcription" | "sentiment" | "engagement" | "inclusivity" | "complete";
  progress: number; // 0-100
  message: string;
  timestamp: Date;
}

export class WebSocketService {
  private io: SocketIOServer;
  private userSockets: Map<string, Set<string>> = new Map();

  constructor(httpServer: HTTPServer) {
    this.io = new SocketIOServer(httpServer, {
      cors: {
        origin: "*",
        methods: ["GET", "POST"],
      },
    });

    this.setupEventHandlers();
  }

  private setupEventHandlers() {
    this.io.on("connection", (socket: Socket) => {
      console.log(`[WebSocket] Client connected: ${socket.id}`);

      socket.on("subscribe", (userId: string) => {
        if (!this.userSockets.has(userId)) {
          this.userSockets.set(userId, new Set());
        }
        this.userSockets.get(userId)!.add(socket.id);
        console.log(`[WebSocket] User ${userId} subscribed with socket ${socket.id}`);
      });

      socket.on("disconnect", () => {
        console.log(`[WebSocket] Client disconnected: ${socket.id}`);
        // Clean up user subscriptions
        for (const [userId, sockets] of this.userSockets.entries()) {
          sockets.delete(socket.id);
          if (sockets.size === 0) {
            this.userSockets.delete(userId);
          }
        }
      });
    });
  }

  /**
   * Emit processing progress to a specific user
   */
  public emitProgress(userId: string, progress: ProcessingProgress) {
    const sockets = this.userSockets.get(userId);
    if (sockets) {
      for (const socketId of sockets) {
        this.io.to(socketId).emit("processing:progress", progress);
      }
    }
  }

  /**
   * Emit processing complete event
   */
  public emitComplete(userId: string, recordingId: number, results: any) {
    const sockets = this.userSockets.get(userId);
    if (sockets) {
      for (const socketId of sockets) {
        this.io.to(socketId).emit("processing:complete", {
          recordingId,
          results,
          timestamp: new Date(),
        });
      }
    }
  }

  /**
   * Emit processing error
   */
  public emitError(userId: string, recordingId: number, error: string) {
    const sockets = this.userSockets.get(userId);
    if (sockets) {
      for (const socketId of sockets) {
        this.io.to(socketId).emit("processing:error", {
          recordingId,
          error,
          timestamp: new Date(),
        });
      }
    }
  }

  /**
   * Get Socket.IO instance
   */
  public getIO(): SocketIOServer {
    return this.io;
  }
}

// Singleton instance
let websocketService: WebSocketService | null = null;

export function initWebSocket(httpServer: HTTPServer): WebSocketService {
  if (!websocketService) {
    websocketService = new WebSocketService(httpServer);
  }
  return websocketService;
}

export function getWebSocket(): WebSocketService {
  if (!websocketService) {
    throw new Error("WebSocket service not initialized");
  }
  return websocketService;
}
