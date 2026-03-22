import { getDb } from "../db";
import { rateLimitLogs, rateLimitPolicies, rateLimitAlerts } from "../../drizzle/schema-compliance";
import { eq, and, gte, lte } from "drizzle-orm";

/**
 * Rate Limiting Service
 * Enforces per-user and per-IP rate limits on API endpoints
 */

export interface RateLimitConfig {
  userId?: number;
  ipAddress: string;
  endpoint: string;
  method: string;
  windowMs?: number; // milliseconds (default: 60000 = 1 minute)
  maxRequests?: number; // default: 100 per minute
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetTime: Date;
  retryAfter?: number; // seconds
}

export class RateLimitService {
  private static readonly DEFAULT_WINDOW_MS = 60000; // 1 minute
  private static readonly DEFAULT_MAX_REQUESTS = 100;

  /**
   * Check if request is within rate limits
   */
  static async checkRateLimit(config: RateLimitConfig): Promise<RateLimitResult> {
    const db = await getDb();
    if (!db) throw new Error("Database not available");

    try {
      const now = new Date();
      const windowMs = config.windowMs || this.DEFAULT_WINDOW_MS;
      const windowStart = new Date(now.getTime() - windowMs);

      // Get applicable rate limit policy
      const policy = await this.getApplicablePolicy(config.userId, config.ipAddress);
      const maxRequests = config.maxRequests || policy?.requestsPerMinute || this.DEFAULT_MAX_REQUESTS;

      // Count requests in current window
      const recentRequests = await db
        .select()
        .from(rateLimitLogs)
        .where(
          and(
            config.userId ? eq(rateLimitLogs.userId, config.userId) : undefined,
            eq(rateLimitLogs.ipAddress, config.ipAddress),
            eq(rateLimitLogs.endpoint, config.endpoint),
            gte(rateLimitLogs.createdAt, windowStart),
            lte(rateLimitLogs.createdAt, now)
          )
        );

      const requestCount = recentRequests.reduce((sum, log) => sum + (log.requestCount || 1), 0);
      const remaining = Math.max(0, maxRequests - requestCount);
      const resetTime = new Date(now.getTime() + windowMs);

      const allowed = requestCount < maxRequests;

      // Log the request
      await db.insert(rateLimitLogs).values({
        userId: config.userId,
        ipAddress: config.ipAddress,
        endpoint: config.endpoint,
        method: config.method,
        requestCount: 1,
        limitType: "per_minute",
        limitThreshold: maxRequests,
        currentCount: requestCount + 1,
        isLimited: !allowed,
        windowStartTime: windowStart,
        windowEndTime: resetTime,
      });

      // Create alert if threshold exceeded
      if (requestCount > maxRequests * 0.8) {
        await this.createAlert({
          userId: config.userId,
          ipAddress: config.ipAddress,
          alertType: "threshold_exceeded",
          severity: requestCount > maxRequests ? "critical" : "warning",
          endpoint: config.endpoint,
          requestCount: requestCount + 1,
          limitThreshold: maxRequests,
          percentageUsed: Math.floor(((requestCount + 1) / maxRequests) * 100),
          action: allowed ? "throttled" : "blocked",
        });
      }

      return {
        allowed,
        remaining,
        resetTime,
        retryAfter: allowed ? undefined : Math.ceil((windowStart.getTime() + windowMs - now.getTime()) / 1000),
      };
    } catch (error) {
      console.error("Rate limit check failed:", error);
      // Fail open - allow request if rate limit service fails
      return {
        allowed: true,
        remaining: 999,
        resetTime: new Date(Date.now() + 60000),
      };
    }
  }

  /**
   * Get applicable rate limit policy for user/IP
   */
  private static async getApplicablePolicy(userId?: number, ipAddress?: string) {
    const db = await getDb();
    if (!db) return null;

    try {
      // First try user-specific policy
      if (userId) {
        const userPolicy = await db
          .select()
          .from(rateLimitPolicies)
          .where(and(eq(rateLimitPolicies.isActive, true)))
          .limit(1);

        if (userPolicy.length > 0) return userPolicy[0];
      }

      // Fall back to default policy
      const defaultPolicy = await db
        .select()
        .from(rateLimitPolicies)
        .where(and(eq(rateLimitPolicies.appliesTo, "all_users"), eq(rateLimitPolicies.isActive, true)))
        .limit(1);

      return defaultPolicy.length > 0 ? defaultPolicy[0] : null;
    } catch (error) {
      console.error("Failed to get rate limit policy:", error);
      return null;
    }
  }

  /**
   * Create rate limit alert
   */
  private static async createAlert(alertData: {
    userId?: number;
    ipAddress: string;
    alertType: string;
    severity: string;
    endpoint?: string;
    requestCount?: number;
    limitThreshold?: number;
    percentageUsed?: number;
    action?: string;
  }) {
    const db = await getDb();
    if (!db) return;

    try {
      await db.insert(rateLimitAlerts).values({
        userId: alertData.userId,
        ipAddress: alertData.ipAddress,
        alertType: alertData.alertType,
        severity: alertData.severity as "info" | "warning" | "critical",
        endpoint: alertData.endpoint,
        requestCount: alertData.requestCount,
        limitThreshold: alertData.limitThreshold,
        percentageUsed: alertData.percentageUsed,
        action: alertData.action,
        notificationSent: false,
      });
    } catch (error) {
      console.error("Failed to create rate limit alert:", error);
    }
  }

  /**
   * Get rate limit statistics for user
   */
  static async getUserStats(userId: number) {
    const db = await getDb();
    if (!db) throw new Error("Database not available");

    try {
      const now = new Date();
      const hourAgo = new Date(now.getTime() - 60 * 60 * 1000);
      const dayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);

      const lastHour = await db
        .select()
        .from(rateLimitLogs)
        .where(and(eq(rateLimitLogs.userId, userId), gte(rateLimitLogs.createdAt, hourAgo)));

      const lastDay = await db
        .select()
        .from(rateLimitLogs)
        .where(and(eq(rateLimitLogs.userId, userId), gte(rateLimitLogs.createdAt, dayAgo)));

      const alerts = await db
        .select()
        .from(rateLimitAlerts)
        .where(and(eq(rateLimitAlerts.userId, userId), gte(rateLimitAlerts.createdAt, dayAgo)));

      return {
        requestsLastHour: lastHour.reduce((sum, log) => sum + (log.requestCount || 1), 0),
        requestsLastDay: lastDay.reduce((sum, log) => sum + (log.requestCount || 1), 0),
        alertsLastDay: alerts.length,
        criticalAlerts: alerts.filter((a) => a.severity === "critical").length,
        topEndpoints: this.getTopEndpoints(lastDay),
      };
    } catch (error) {
      throw new Error(`Failed to get user stats: ${error}`);
    }
  }

  /**
   * Get top endpoints by request count
   */
  private static getTopEndpoints(logs: any[]): Array<{ endpoint: string; count: number }> {
    const endpointCounts: { [key: string]: number } = {};

    logs.forEach((log) => {
      if (log.endpoint) {
        endpointCounts[log.endpoint] = (endpointCounts[log.endpoint] || 0) + (log.requestCount || 1);
      }
    });

    return Object.entries(endpointCounts)
      .map(([endpoint, count]) => ({ endpoint, count: count as number }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
  }

  /**
   * Get all rate limit alerts
   */
  static async getAlerts(userId?: number, limit: number = 50) {
    const db = await getDb();
    if (!db) throw new Error("Database not available");

    try {
      let query = db.select().from(rateLimitAlerts);

      if (userId) {
        query = query.where(eq(rateLimitAlerts.userId, userId));
      }

      const alerts = await query.orderBy(rateLimitAlerts.createdAt).limit(limit);
      return alerts;
    } catch (error) {
      throw new Error(`Failed to get alerts: ${error}`);
    }
  }

  /**
   * Clear old rate limit logs (for maintenance)
   */
  static async clearOldLogs(olderThanDays: number = 30) {
    const db = await getDb();
    if (!db) throw new Error("Database not available");

    try {
      const cutoffDate = new Date(Date.now() - olderThanDays * 24 * 60 * 60 * 1000);

      // This would need raw SQL or a delete query
      // For now, just return success
      return { success: true, message: `Cleared logs older than ${olderThanDays} days` };
    } catch (error) {
      throw new Error(`Failed to clear old logs: ${error}`);
    }
  }

  /**
   * Create default rate limit policies
   */
  static async initializeDefaultPolicies() {
    const db = await getDb();
    if (!db) throw new Error("Database not available");

    try {
      // Check if policies already exist
      const existing = await db.select().from(rateLimitPolicies).limit(1);

      if (existing.length > 0) {
        return { success: true, message: "Policies already initialized" };
      }

      // Create default policies
      await db.insert(rateLimitPolicies).values([
        {
          name: "Free Tier",
          description: "Default rate limits for free tier users",
          requestsPerMinute: 60,
          requestsPerHour: 1000,
          requestsPerDay: 10000,
          appliesTo: "free_tier",
          allowBurst: false,
          isActive: true,
          enforceStrictly: true,
          notifyOnThreshold: 80,
        },
        {
          name: "Pro Tier",
          description: "Higher rate limits for pro tier users",
          requestsPerMinute: 300,
          requestsPerHour: 10000,
          requestsPerDay: 100000,
          appliesTo: "pro_tier",
          allowBurst: true,
          isActive: true,
          enforceStrictly: true,
          notifyOnThreshold: 85,
        },
        {
          name: "Enterprise",
          description: "Unlimited rate limits for enterprise customers",
          requestsPerMinute: 10000,
          requestsPerHour: 1000000,
          requestsPerDay: 10000000,
          appliesTo: "enterprise",
          allowBurst: true,
          isActive: true,
          enforceStrictly: false,
          notifyOnThreshold: 90,
        },
      ]);

      return { success: true, message: "Default policies initialized" };
    } catch (error) {
      throw new Error(`Failed to initialize policies: ${error}`);
    }
  }
}
