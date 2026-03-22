import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { recordingsRouter } from "./routers/recordings";
import { samplesRouter } from "./routers/samples";
import { exportsRouter } from "./routers/exports";
import { batchRouter } from "./routers/batch";
import { brandingRouter } from "./routers/branding";
import { webhooksRouter } from "./routers/webhooks";
import { integrationsRouter } from "./routers/integrations";
import { analyticsRouter } from "./routers/analytics";
import { auditLogRouter } from "./routers/auditLog";
import { libraryRouter } from "./routers/library";
import { reportsRouter } from "./routers/reports";
import { templatesRouter } from "./routers/templates";
import { zapierRouter } from "./routers/zapier";
import { retentionRouter } from "./routers/retention";
import { complianceRouter, rateLimitRouter } from "./routers/compliance";
import { adminRouter } from "./routers/admin";

export const appRouter = router({
    // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  recordings: recordingsRouter,
  samples: samplesRouter,
  exports: exportsRouter,
  batch: batchRouter,
  branding: brandingRouter,
  webhooks: webhooksRouter,
  integrations: integrationsRouter,
  analytics: analyticsRouter,
  auditLog: auditLogRouter,
  library: libraryRouter,
  reports: reportsRouter,
  templates: templatesRouter,
  zapier: zapierRouter,
  retention: retentionRouter,
  compliance: complianceRouter,
  rateLimit: rateLimitRouter,
  admin: adminRouter,
});

export type AppRouter = typeof appRouter;
