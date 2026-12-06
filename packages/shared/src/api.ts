import { z } from "zod";

export const LevelSchema = z.enum(["basic", "medium", "advanced"]);
export const PronounSchema = z.enum(["he", "she", "they"]);
export const RoleSchema = z.enum(["parent", "teacher", "therapist"]);
export const PhotoCategorySchema = z.enum(["people", "places", "activities"]);

export const CredentialsSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(254),
  password: z.string().min(8).max(200),
});

/** Partial update used by each onboarding step and by Settings (FR-1.3 to FR-1.5). */
export const ProfileUpdateSchema = z.object({
  caregiverName: z.string().trim().min(1).max(80).optional(),
  role: RoleSchema.optional(),
  child: z
    .object({
      name: z.string().trim().min(1).max(40).optional(),
      pronoun: PronounSchema.optional(),
      level: LevelSchema.optional(),
    })
    .optional(),
  onboarded: z.boolean().optional(),
});

export const PhotoUploadQuerySchema = z.object({
  label: z.string().trim().min(1).max(40),
  category: PhotoCategorySchema,
});

export type Credentials = z.infer<typeof CredentialsSchema>;
export type ProfileUpdate = z.infer<typeof ProfileUpdateSchema>;
export type PhotoCategory = z.infer<typeof PhotoCategorySchema>;

export interface Me {
  email: string;
  caregiverName: string | null;
  role: z.infer<typeof RoleSchema> | null;
  onboarded: boolean;
  child: { id: string; name: string; pronoun: z.infer<typeof PronounSchema>; level: z.infer<typeof LevelSchema> } | null;
}

export interface PhotoDto {
  id: string;
  label: string;
  category: PhotoCategory;
  url: string;
}

/** Largest photo the API accepts, after client-side resize (FR-1.6). Photos live in D1, whose rows max out at 2 MB. */
export const MAX_PHOTO_BYTES = 400_000;
