import { z } from "zod";

export const reviewVerificationSchema = z.discriminatedUnion("status", [
  z.object({ status: z.literal("verified") }),
  z.object({
    status: z.literal("rejected"),
    rejectionReason: z.string().min(1, "Rejection reason is required"),
  }),
]);

export type ReviewVerificationInput = z.infer<typeof reviewVerificationSchema>;
