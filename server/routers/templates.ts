import { protectedProcedure, router } from "../_core/trpc";
import { z } from "zod";
import { TemplateBuilderService } from "../services/templateBuilderService";

export const templatesRouter = router({
  /**
   * Get all templates for the current user
   */
  getAll: protectedProcedure.query(async ({ ctx }) => {
    // TODO: Implement database query to get user's templates
    return [];
  }),

  /**
   * Get a specific template by ID
   */
  getById: protectedProcedure.input(z.object({ templateId: z.number() })).query(async ({ input, ctx }) => {
    // TODO: Implement database query to get template by ID
    return null;
  }),

  /**
   * Create a new template
   */
  create: protectedProcedure
    .input(
      z.object({
        name: z.string().min(1),
        description: z.string().optional(),
        companyName: z.string().optional(),
        logoUrl: z.string().optional(),
        primaryColor: z.string().optional(),
        secondaryColor: z.string().optional(),
        accentColor: z.string().optional(),
        includeMetrics: z.object({
          sentiment: z.boolean(),
          engagement: z.boolean(),
          inclusivity: z.boolean(),
          speakers: z.boolean(),
          trends: z.boolean(),
          recommendations: z.boolean(),
        }),
        sections: z.array(
          z.object({
            id: z.string(),
            type: z.enum(["header", "sentiment", "engagement", "inclusivity", "speakers", "trends", "recommendations", "custom"]),
            title: z.string(),
            order: z.number(),
            visible: z.boolean(),
            customContent: z.string().optional(),
          })
        ),
      })
    )
    .mutation(async ({ input, ctx }) => {
      try {
        const templateConfig = {
          name: input.name,
          description: input.description,
          companyName: input.companyName,
          logoUrl: input.logoUrl,
          primaryColor: input.primaryColor,
          secondaryColor: input.secondaryColor,
          accentColor: input.accentColor,
          includeMetrics: input.includeMetrics,
          sections: input.sections,
        };

        const template = TemplateBuilderService.createTemplate(templateConfig);

        // TODO: Save to database
        // const result = await db.insert(reportTemplates).values({
        //   ...template,
        //   userId: ctx.user.id,
        // });

        return {
          success: true,
          message: "Template created successfully",
          // templateId: result.insertId,
        };
      } catch (error) {
        throw new Error(`Failed to create template: ${error}`);
      }
    }),

  /**
   * Update an existing template
   */
  update: protectedProcedure
    .input(
      z.object({
        templateId: z.number(),
        name: z.string().optional(),
        description: z.string().optional(),
        companyName: z.string().optional(),
        logoUrl: z.string().optional(),
        primaryColor: z.string().optional(),
        secondaryColor: z.string().optional(),
        accentColor: z.string().optional(),
        includeMetrics: z
          .object({
            sentiment: z.boolean(),
            engagement: z.boolean(),
            inclusivity: z.boolean(),
            speakers: z.boolean(),
            trends: z.boolean(),
            recommendations: z.boolean(),
          })
          .optional(),
        sections: z
          .array(
            z.object({
              id: z.string(),
              type: z.enum(["header", "sentiment", "engagement", "inclusivity", "speakers", "trends", "recommendations", "custom"]),
              title: z.string(),
              order: z.number(),
              visible: z.boolean(),
              customContent: z.string().optional(),
            })
          )
          .optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      try {
        // TODO: Update template in database
        return {
          success: true,
          message: "Template updated successfully",
        };
      } catch (error) {
        throw new Error(`Failed to update template: ${error}`);
      }
    }),

  /**
   * Delete a template
   */
  delete: protectedProcedure.input(z.object({ templateId: z.number() })).mutation(async ({ input, ctx }) => {
    try {
      // TODO: Delete template from database
      return {
        success: true,
        message: "Template deleted successfully",
      };
    } catch (error) {
      throw new Error(`Failed to delete template: ${error}`);
    }
  }),

  /**
   * Duplicate a template
   */
  duplicate: protectedProcedure
    .input(
      z.object({
        templateId: z.number(),
        newName: z.string(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      try {
        // TODO: Get original template and create a copy
        return {
          success: true,
          message: "Template duplicated successfully",
          // newTemplateId: result.insertId,
        };
      } catch (error) {
        throw new Error(`Failed to duplicate template: ${error}`);
      }
    }),

  /**
   * Generate preview HTML for a template
   */
  generatePreview: protectedProcedure
    .input(
      z.object({
        name: z.string(),
        companyName: z.string().optional(),
        logoUrl: z.string().optional(),
        primaryColor: z.string().optional(),
        secondaryColor: z.string().optional(),
        accentColor: z.string().optional(),
        includeMetrics: z.object({
          sentiment: z.boolean(),
          engagement: z.boolean(),
          inclusivity: z.boolean(),
          speakers: z.boolean(),
          trends: z.boolean(),
          recommendations: z.boolean(),
        }),
        sections: z.array(
          z.object({
            id: z.string(),
            type: z.enum(["header", "sentiment", "engagement", "inclusivity", "speakers", "trends", "recommendations", "custom"]),
            title: z.string(),
            order: z.number(),
            visible: z.boolean(),
            customContent: z.string().optional(),
          })
        ),
      })
    )
    .query(({ input }) => {
      try {
        const previewHtml = TemplateBuilderService.generatePreviewHtml(input, {});
        return {
          success: true,
          previewHtml,
        };
      } catch (error) {
        throw new Error(`Failed to generate preview: ${error}`);
      }
    }),

  /**
   * Get default sections for a new template
   */
  getDefaultSections: protectedProcedure.query(() => {
    return TemplateBuilderService.getDefaultSections();
  }),

  /**
   * Set a template as default
   */
  setAsDefault: protectedProcedure.input(z.object({ templateId: z.number() })).mutation(async ({ input, ctx }) => {
    try {
      // TODO: Update database to set template as default
      return {
        success: true,
        message: "Template set as default",
      };
    } catch (error) {
      throw new Error(`Failed to set template as default: ${error}`);
    }
  }),
});
