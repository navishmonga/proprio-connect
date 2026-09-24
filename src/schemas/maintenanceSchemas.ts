import { z } from "zod";

export const maintenanceCreateSchema = z.object({
  propertyId: z.string().min(1, "Property is required"),
  title: z
    .string()
    .min(1, "Title is required")
    .min(3, "Title must be at least 3 characters")
    .max(100, "Title cannot exceed 100 characters"),
  description: z
    .string()
    .min(1, "Description is required")
    .min(10, "Description must be at least 10 characters")
    .max(1000, "Description cannot exceed 1000 characters"),
  category: z.enum(["plumbing", "electrical", "hvac", "appliance", "other"], {
    required_error: "Please select a category",
  }),
  priority: z.enum(["low", "medium", "high", "urgent"], {
    required_error: "Please select a priority",
  }),
  images: z.array(z.string().url("Invalid image URL")).optional(),
});

export const maintenanceUpdateSchema = z.object({
  status: z
    .enum(["submitted", "scheduled", "in-progress", "resolved", "cancelled"])
    .optional(),
  scheduledDate: z.string().datetime().optional(),
  completedDate: z.string().datetime().optional(),
  assignedTo: z.string().optional(),
  notes: z.string().max(500, "Notes cannot exceed 500 characters").optional(),
});

export type MaintenanceCreateFormData = z.infer<typeof maintenanceCreateSchema>;
export type MaintenanceUpdateFormData = z.infer<typeof maintenanceUpdateSchema>;

