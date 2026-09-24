import { z } from "zod";

export const paymentCreateSchema = z.object({
  propertyId: z.string().min(1, "Property is required"),
  amount: z
    .number()
    .min(0.01, "Amount must be greater than 0")
    .max(1000000, "Amount cannot exceed $1,000,000"),
  dueDate: z.string().datetime("Invalid date format"),
});

export const paymentUpdateSchema = z.object({
  status: z.enum(["pending", "paid", "overdue", "cancelled"]).optional(),
  paidDate: z.string().datetime("Invalid date format").optional(),
  method: z
    .enum(["bank_transfer", "credit_card", "check", "cash"])
    .optional(),
  transactionId: z.string().optional(),
});

export type PaymentCreateFormData = z.infer<typeof paymentCreateSchema>;
export type PaymentUpdateFormData = z.infer<typeof paymentUpdateSchema>;

