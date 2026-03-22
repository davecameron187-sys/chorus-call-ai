import { TRPCError } from "@trpc/server";
import { UserRole } from "../../drizzle/schema";

/**
 * Check if user has required role
 */
export function requireRole(requiredRole: UserRole | UserRole[]) {
  return (userRole: UserRole | undefined): boolean => {
    if (!userRole) return false;

    const roles = Array.isArray(requiredRole) ? requiredRole : [requiredRole];
    return roles.includes(userRole);
  };
}

/**
 * Role hierarchy: admin > editor > view-only
 */
export function hasRoleOrHigher(userRole: UserRole | undefined, minimumRole: UserRole): boolean {
  if (!userRole) return false;

  const roleHierarchy: Record<UserRole, number> = {
    "view-only": 1,
    editor: 2,
    admin: 3,
  };

  return roleHierarchy[userRole] >= roleHierarchy[minimumRole];
}

/**
 * Get role permissions
 */
export function getRolePermissions(role: UserRole) {
  const permissions: Record<UserRole, string[]> = {
    "view-only": ["view_recordings", "view_reports", "view_audit_logs"],
    editor: ["view_recordings", "view_reports", "view_audit_logs", "upload_recordings", "delete_own_recordings", "export_reports"],
    admin: ["view_recordings", "view_reports", "view_audit_logs", "upload_recordings", "delete_recordings", "export_reports", "manage_operators", "view_all_audit_logs"],
  };

  return permissions[role] || [];
}

/**
 * Check if user has permission
 */
export function hasPermission(role: UserRole | undefined, permission: string): boolean {
  if (!role) return false;

  const permissions = getRolePermissions(role);
  return permissions.includes(permission);
}

/**
 * Create role-based middleware for tRPC
 */
export function createRoleMiddleware(requiredRoles: UserRole | UserRole[]) {
  return async (opts: any) => {
    const { ctx, next } = opts;

    if (!ctx.user) {
      throw new TRPCError({
        code: "UNAUTHORIZED",
        message: "User not authenticated",
      });
    }

    const userRole = ctx.user.role as UserRole;
    const roles = Array.isArray(requiredRoles) ? requiredRoles : [requiredRoles];

    if (!roles.includes(userRole)) {
      throw new TRPCError({
        code: "FORBIDDEN",
        message: `User role '${userRole}' does not have permission for this action. Required roles: ${roles.join(", ")}`,
      });
    }

    return next({
      ctx: {
        ...ctx,
        userRole,
      },
    });
  };
}
