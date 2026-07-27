import { z } from "zod";

export const emailSchema = z.string().email("Invalid email address").min(1, "Email is required");

export const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .max(128, "Password is too long")
  .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
  .regex(/[a-z]/, "Password must contain at least one lowercase letter")
  .regex(/[0-9]/, "Password must contain at least one number")
  .regex(/[^A-Za-z0-9]/, "Password must contain at least one special character");

export const nameSchema = z.string().min(1, "Name is required").max(100, "Name is too long");

export const slugSchema = z
  .string()
  .min(1, "Slug is required")
  .max(50, "Slug is too long")
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug can only contain lowercase letters, numbers, and hyphens");

export const urlSchema = z.string().url("Invalid URL").min(1, "URL is required");

export const colorSchema = z.string().regex(/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/, "Invalid color format");

export const paginationSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
  sort: z.string().optional(),
  order: z.enum(["asc", "desc"]).default("desc"),
});

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Password is required"),
  rememberMe: z.boolean(),
});

export const registerSchema = z
  .object({
    name: nameSchema.optional(),
    email: emailSchema,
    password: passwordSchema,
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const resetPasswordSchema = z.object({
  email: emailSchema,
});

export const updatePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required"),
    newPassword: passwordSchema,
    confirmPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const profileSchema = z.object({
  name: nameSchema.optional(),
  bio: z.string().max(500, "Bio is too long").optional(),
  avatarUrl: z.string().url("Invalid avatar URL").optional().or(z.literal("")),
  timezone: z.string().min(1, "Timezone is required"),
  locale: z.string().min(1, "Locale is required"),
});

export const workspaceSchema = z.object({
  name: z.string().min(1, "Workspace name is required").max(100, "Name is too long"),
  slug: slugSchema,
  description: z.string().max(500, "Description is too long").optional(),
  color: colorSchema,
  logoUrl: z.string().url("Invalid logo URL").optional().or(z.literal("")),
});

export const folderSchema = z.object({
  name: z.string().min(1, "Folder name is required").max(100, "Name is too long"),
  description: z.string().max(500, "Description is too long").optional(),
  icon: z.string().optional(),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/, "Invalid color format").optional(),
  parentId: z.string().cuid("Invalid folder ID").optional(),
  order: z.number().int().min(0).default(0),
});

export const applicationSchema = z.object({
  name: z.string().min(1, "App name is required").max(100, "Name is too long"),
  description: z.string().max(1000, "Description is too long").optional(),
  url: z.string().url("Invalid URL"),
  iconUrl: z.string().url("Invalid icon URL").optional().or(z.literal("")),
  logoUrl: z.string().url("Invalid logo URL").optional().or(z.literal("")),
  folderId: z.string().cuid("Invalid folder ID").optional(),
  categoryId: z.string().cuid("Invalid category ID").optional(),
  metadata: z.record(z.string(), z.unknown()).optional(),
  tagIds: z.array(z.string()).optional(),
});

export const tagSchema = z.object({
  name: z.string().min(1, "Tag name is required").max(50, "Name is too long"),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/, "Invalid color format").default("#6366f1"),
});

export const categorySchema = z.object({
  name: z.string().min(1, "Category name is required").max(100, "Name is too long"),
  description: z.string().max(500, "Description is too long").optional(),
  icon: z.string().optional(),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/, "Invalid color format").optional(),
  order: z.number().int().min(0).default(0),
});

export const projectSchema = z.object({
  name: z.string().min(1, "Project name is required").max(100, "Name is too long"),
  description: z.string().max(1000, "Description is too long").optional(),
  icon: z.string().optional(),
  color: colorSchema.optional(),
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
});

export const companySchema = z.object({
  name: z.string().min(1, "Company name is required").max(100, "Name is too long"),
  domain: z.string().url("Invalid domain URL").optional(),
  logoUrl: z.string().url("Invalid logo URL").optional().or(z.literal("")),
  description: z.string().max(1000, "Description is too long").optional(),
});

export const shortcutSchema = z.object({
  name: z.string().min(1, "Shortcut name is required").max(100, "Name is too long"),
  key: z.string().min(1, "Key combination is required").max(50, "Key is too long"),
  action: z.enum(["OPEN_APP", "OPEN_URL", "RUN_COMMAND", "SEARCH", "NEW_TAB"]),
  targetId: z.string().optional(),
  targetType: z.enum(["app", "url", "command"]).optional(),
  order: z.number().int().min(0).default(0),
  isGlobal: z.boolean().default(false),
});

export const userSettingsSchema = z.object({
  theme: z.enum(["LIGHT", "DARK", "SYSTEM"]).default("SYSTEM"),
  density: z.enum(["COMPACT", "COMFORTABLE", "SPACIOUS"]).default("COMFORTABLE"),
  sidebarCollapsed: z.boolean().default(false),
  reducedMotion: z.boolean().default(false),
  language: z.string().default("en"),
  dateFormat: z.string().default("YYYY-MM-DD"),
  timeFormat: z.enum(["H12", "H24"]).default("H24"),
  weekStart: z.enum(["SUNDAY", "MONDAY"]).default("MONDAY"),
  notificationsEnabled: z.boolean().default(true),
  emailNotifications: z.boolean().default(true),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
export type UpdatePasswordInput = z.infer<typeof updatePasswordSchema>;
export type ProfileInput = z.infer<typeof profileSchema>;
export type WorkspaceInput = z.infer<typeof workspaceSchema>;
export type FolderInput = z.infer<typeof folderSchema>;
export type ApplicationInput = z.infer<typeof applicationSchema>;
export type TagInput = z.infer<typeof tagSchema>;
export type CategoryInput = z.infer<typeof categorySchema>;
export type ProjectInput = z.infer<typeof projectSchema>;
export type CompanyInput = z.infer<typeof companySchema>;
export type ShortcutInput = z.infer<typeof shortcutSchema>;
export type UserSettingsInput = z.infer<typeof userSettingsSchema>;
export type PaginationInput = z.infer<typeof paginationSchema>;