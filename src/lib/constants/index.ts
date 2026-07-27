export const APP_NAME = "Command Center";
export const APP_DESCRIPTION = "Your personal command center for everything digital";
export const APP_URL = process.env["NEXT_PUBLIC_APP_URL"] || "http://localhost:3000";

export const ROUTES = {
  HOME: "/",
  DASHBOARD: "/dashboard",
  APPS: "/apps",
  SEARCH: "/search",
  WORKSPACES: "/workspaces",
  ANALYTICS: "/analytics",
  FINANCE: "/finance",
  SETTINGS: "/settings",
  AUTH: {
    LOGIN: "/auth/login",
    REGISTER: "/auth/register",
    RESET_PASSWORD: "/auth/reset-password",
    UPDATE_PASSWORD: "/auth/update-password",
  },
} as const;

export const STORAGE_KEYS = {
  THEME: "command-center-theme",
  SIDEBAR_COLLAPSED: "command-center-sidebar-collapsed",
  COMMAND_PALETTE_OPEN: "command-center-cmd-palette",
  RECENT_SEARCHES: "command-center-recent-searches",
  USER_PREFERENCES: "command-center-user-prefs",
} as const;

export const QUERY_KEYS = {
  USER: ["user"],
  WORKSPACES: ["workspaces"],
  WORKSPACE: (id: string) => ["workspaces", id],
  APPS: (workspaceId: string) => ["apps", workspaceId],
  APP: (id: string) => ["apps", id],
  FOLDERS: (workspaceId: string) => ["folders", workspaceId],
  TAGS: (workspaceId: string) => ["tags", workspaceId],
  CATEGORIES: (workspaceId: string) => ["categories", workspaceId],
  PROJECTS: (workspaceId: string) => ["projects", workspaceId],
  COMPANIES: (workspaceId: string) => ["companies", workspaceId],
  FAVORITES: (userId: string) => ["favorites", userId],
  SHORTCUTS: (userId: string) => ["shortcuts", userId],
  NOTIFICATIONS: (userId: string) => ["notifications", userId],
  ACTIVITIES: (workspaceId?: string) => ["activities", workspaceId],
  SETTINGS: (userId: string) => ["settings", userId],
} as const;

export const PAGINATION = {
  DEFAULT_PAGE_SIZE: 20,
  MAX_PAGE_SIZE: 100,
} as const;

export const SHORTCUTS = {
  GLOBAL_SEARCH: "cmd+k",
  COMMAND_PALETTE: "cmd+shift+p",
  NEW_APP: "cmd+n",
  NEW_FOLDER: "cmd+shift+n",
  TOGGLE_SIDEBAR: "cmd+b",
  TOGGLE_THEME: "cmd+shift+d",
  SETTINGS: "cmd+,",
} as const;

export const LIMITS = {
  MAX_WORKSPACES_FREE: 2,
  MAX_APPS_PER_WORKSPACE_FREE: 50,
  MAX_FOLDERS_PER_WORKSPACE_FREE: 20,
  MAX_TAGS_PER_WORKSPACE_FREE: 30,
  MAX_SHORTCUTS_PER_USER: 50,
  MAX_FAVORITES_PER_USER: 100,
  MAX_FILE_SIZE_MB: 10,
  ALLOWED_IMAGE_TYPES: ["image/jpeg", "image/png", "image/webp", "image/gif", "image/svg+xml"],
} as const;

export const REGEX = {
  EMAIL: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  URL: /^https?:\/\/(www\.)?[-a-zA-Z0-9@:%._\+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b([-a-zA-Z0-9()@:%_\+.~#?&//=]*)$/,
  SLUG: /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
  COLOR_HEX: /^#[0-9A-Fa-f]{6}$/,
  KEY_COMBO: /^(cmd|ctrl|alt|shift)\+[a-z0-9]+$/i,
} as const;

export const DATE_FORMATS = {
  SHORT: "MMM d, yyyy",
  MEDIUM: "MMMM d, yyyy",
  LONG: "EEEE, MMMM d, yyyy",
  TIME: "HH:mm",
  DATETIME: "MMM d, yyyy HH:mm",
  RELATIVE: "relative",
} as const;

export const THEME_STORAGE_KEY = "command-center-theme";
export const SIDEBAR_STORAGE_KEY = "command-center-sidebar";