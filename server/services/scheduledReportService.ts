import cron from "node-cron";
import { ReportGenerationService } from "./reportGenerationService";

export interface ScheduledJob {
  id: number;
  scheduleId: number;
  task: cron.ScheduledTask;
}

export class ScheduledReportService {
  private static jobs: Map<number, ScheduledJob> = new Map();

  /**
   * Convert schedule to cron expression
   * frequency: "daily" | "weekly" | "monthly"
   * timeOfDay: "HH:MM"
   * dayOfWeek: 0-6 (for weekly)
   * dayOfMonth: 1-31 (for monthly)
   */
  private static getCronExpression(
    frequency: string,
    timeOfDay: string,
    dayOfWeek?: number,
    dayOfMonth?: number
  ): string {
    const [hours, minutes] = timeOfDay.split(":").map(Number);

    switch (frequency) {
      case "daily":
        // Every day at specified time
        return `${minutes} ${hours} * * *`;

      case "weekly":
        // Every specified day of week at specified time
        const dow = dayOfWeek ?? 1; // Default to Monday
        return `${minutes} ${hours} * * ${dow}`;

      case "monthly":
        // Every specified day of month at specified time
        const dom = dayOfMonth ?? 1; // Default to 1st
        return `${minutes} ${hours} ${dom} * *`;

      default:
        throw new Error(`Unknown frequency: ${frequency}`);
    }
  }

  /**
   * Schedule a report delivery
   */
  public static scheduleReport(
    scheduleId: number,
    frequency: string,
    timeOfDay: string,
    dayOfWeek?: number,
    dayOfMonth?: number,
    callback?: (scheduleId: number) => Promise<void>
  ): ScheduledJob {
    const cronExpression = this.getCronExpression(frequency, timeOfDay, dayOfWeek, dayOfMonth);

    console.log(`[ScheduledReports] Scheduling report ${scheduleId} with cron: ${cronExpression}`);

    const task = cron.schedule(cronExpression, async () => {
      console.log(`[ScheduledReports] Running scheduled report ${scheduleId}`);

      try {
        if (callback) {
          await callback(scheduleId);
        } else {
          await this.executeReport(scheduleId);
        }
      } catch (error) {
        console.error(`[ScheduledReports] Error executing report ${scheduleId}:`, error);
      }
    });

    const job: ScheduledJob = { id: scheduleId, scheduleId, task };
    this.jobs.set(scheduleId, job);

    return job;
  }

  /**
   * Execute a report (called by scheduler or manually)
   */
  public static async executeReport(scheduleId: number): Promise<void> {
    console.log(`[ScheduledReports] Executing report for schedule ${scheduleId}`);

    // In production:
    // 1. Fetch schedule from database
    // 2. Generate metrics based on filters
    // 3. Create HTML and CSV reports
    // 4. Send emails to recipients
    // 5. Store in report history
    // 6. Update nextRunAt timestamp

    // Mock implementation
    const metrics = await ReportGenerationService.generateReport(1, new Date().toISOString().split("T")[0]);
    const htmlReport = await ReportGenerationService.generateHTMLReport(metrics);
    const csvReport = await ReportGenerationService.generateCSVReport(metrics);

    console.log(`[ScheduledReports] Report generated successfully for schedule ${scheduleId}`);
  }

  /**
   * Unschedule a report
   */
  public static unscheduleReport(scheduleId: number): boolean {
    const job = this.jobs.get(scheduleId);
    if (job) {
      job.task.stop();
      this.jobs.delete(scheduleId);
      console.log(`[ScheduledReports] Unscheduled report ${scheduleId}`);
      return true;
    }
    return false;
  }

  /**
   * Update a scheduled report
   */
  public static updateSchedule(
    scheduleId: number,
    frequency: string,
    timeOfDay: string,
    dayOfWeek?: number,
    dayOfMonth?: number
  ): ScheduledJob {
    // Unschedule existing
    this.unscheduleReport(scheduleId);

    // Schedule new
    return this.scheduleReport(scheduleId, frequency, timeOfDay, dayOfWeek, dayOfMonth);
  }

  /**
   * Get all scheduled jobs
   */
  public static getAllJobs(): ScheduledJob[] {
    return Array.from(this.jobs.values());
  }

  /**
   * Get job by schedule ID
   */
  public static getJob(scheduleId: number): ScheduledJob | undefined {
    return this.jobs.get(scheduleId);
  }

  /**
   * Stop all scheduled reports
   */
  public static stopAll(): void {
    for (const job of this.jobs.values()) {
      job.task.stop();
    }
    this.jobs.clear();
    console.log("[ScheduledReports] All scheduled reports stopped");
  }

  /**
   * Get next run time for a schedule
   */
  public static getNextRunTime(
    frequency: string,
    timeOfDay: string,
    dayOfWeek?: number,
    dayOfMonth?: number
  ): Date {
    const [hours, minutes] = timeOfDay.split(":").map(Number);
    const now = new Date();
    let nextRun = new Date();

    switch (frequency) {
      case "daily":
        nextRun.setHours(hours, minutes, 0, 0);
        if (nextRun <= now) {
          nextRun.setDate(nextRun.getDate() + 1);
        }
        break;

      case "weekly":
        const dow = dayOfWeek ?? 1;
        nextRun.setHours(hours, minutes, 0, 0);
        const currentDow = nextRun.getDay();
        const daysUntilTarget = (dow - currentDow + 7) % 7 || 7;
        nextRun.setDate(nextRun.getDate() + daysUntilTarget);
        if (nextRun <= now) {
          nextRun.setDate(nextRun.getDate() + 7);
        }
        break;

      case "monthly":
        const dom = dayOfMonth ?? 1;
        nextRun.setHours(hours, minutes, 0, 0);
        nextRun.setDate(dom);
        if (nextRun <= now) {
          nextRun.setMonth(nextRun.getMonth() + 1);
        }
        break;
    }

    return nextRun;
  }
}

/**
 * Initialize all scheduled reports from database
 * Call this on server startup
 */
export async function initializeScheduledReports(): Promise<void> {
  console.log("[ScheduledReports] Initializing scheduled reports from database...");

  // In production:
  // 1. Fetch all active report schedules from database
  // 2. Schedule each one using ScheduledReportService.scheduleReport()
  // 3. Log initialization status

  console.log("[ScheduledReports] Scheduled reports initialized");
}
