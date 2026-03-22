import * as db from "../db";
import { TrpcContext } from "./context";

export interface AuditContext extends TrpcContext {
  auditLog: (action: string, resourceType: string, resourceId?: number, resourceName?: string, details?: any) => Promise<void>;
}

export async function createAuditLog(
  ctx: TrpcContext,
  action: string,
  resourceType: string,
  resourceId?: number,
  resourceName?: string,
  details?: any,
  status: "success" | "failure" = "success",
  errorMessage?: string
) {
  if (!ctx.user) {
    console.warn("[Audit] Cannot log action: no user in context");
    return;
  }

  // Extract IP address from request
  const ipAddress = ctx.req.ip || ctx.req.headers["x-forwarded-for"] as string || "unknown";
  const userAgent = ctx.req.headers["user-agent"] as string || "unknown";

  await db.logAuditAction({
    userId: ctx.user.id,
    action,
    resourceType,
    resourceId,
    resourceName,
    details,
    ipAddress: typeof ipAddress === "string" ? ipAddress : ipAddress[0],
    userAgent,
    status,
    errorMessage,
  });
}

export function auditLoggingMiddleware() {
  return async (opts: any) => {
    const { ctx, next } = opts;

    // Add audit logging function to context
    const auditLog = async (
      action: string,
      resourceType: string,
      resourceId?: number,
      resourceName?: string,
      details?: any
    ) => {
      await createAuditLog(ctx, action, resourceType, resourceId, resourceName, details, "success");
    };

    return next({
      ctx: {
        ...ctx,
        auditLog,
      },
    });
  };
}
