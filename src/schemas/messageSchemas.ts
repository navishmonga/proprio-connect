import { z } from "zod";

export const messageCreateSchema = z.object({
  receiverId: z.string().min(1, "Receiver is required"),
  content: z
    .string()
    .min(1, "Message content is required")
    .min(1, "Message cannot be empty")
    .max(2000, "Message cannot exceed 2000 characters"),
  attachments: z.array(z.string().url("Invalid attachment URL")).optional(),
});

export type MessageCreateFormData = z.infer<typeof messageCreateSchema>;

