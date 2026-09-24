import { z } from "zod";

export const propertyCreateSchema = z.object({
  name: z.string().min(1, "Property name is required"),
  address: z.string().min(1, "Address is required"),
  city: z.string().min(1, "City is required"),
  state: z.string().min(1, "State is required"),
  zipCode: z
    .string()
    .min(1, "ZIP code is required")
    .regex(/^\d{5}(-\d{4})?$/, "Invalid ZIP code format"),
  type: z.enum(["apartment", "house", "condo", "townhouse"], {
    required_error: "Please select a property type",
  }),
  bedrooms: z
    .number()
    .int("Bedrooms must be a whole number")
    .min(0, "Bedrooms cannot be negative")
    .max(20, "Bedrooms cannot exceed 20"),
  bathrooms: z
    .number()
    .min(0.5, "Bathrooms must be at least 0.5")
    .max(20, "Bathrooms cannot exceed 20"),
  squareFeet: z
    .number()
    .int("Square feet must be a whole number")
    .min(1, "Square feet must be at least 1")
    .optional(),
  rent: z
    .number()
    .min(0, "Rent cannot be negative")
    .max(1000000, "Rent cannot exceed $1,000,000"),
  images: z.array(z.string().url("Invalid image URL")).optional(),
  description: z.string().optional(),
  amenities: z.array(z.string()).optional(),
});

export const propertyUpdateSchema = propertyCreateSchema.partial().extend({
  status: z.enum(["available", "occupied", "maintenance"]).optional(),
});

export type PropertyCreateFormData = z.infer<typeof propertyCreateSchema>;
export type PropertyUpdateFormData = z.infer<typeof propertyUpdateSchema>;

