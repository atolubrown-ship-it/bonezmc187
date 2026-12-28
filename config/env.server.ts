import "server-only";
import { z } from "zod";

const serverSchema = z.object({
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1),
  RESEND_API_KEY: z.string().min(1),
  EMAIL_FROM: z.string().min(3),
  PHOTO_BUCKET: z.string().min(1),
  PHOTO_RETENTION_DAYS: z.coerce.number().int().positive(),
});

export function getServerEnv() {
  return serverSchema.parse(process.env);
}
