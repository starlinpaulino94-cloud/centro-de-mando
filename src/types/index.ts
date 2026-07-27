export type Theme = "light" | "dark" | "system";
export type Density = "compact" | "comfortable" | "spacious";
export type TimeFormat = "H12" | "H24";
export type WeekStart = "sunday" | "monday";

export interface UserSettings {
  theme: Theme;
  density: Density;
  sidebarCollapsed: boolean;
  reducedMotion: boolean;
  language: string;
  dateFormat: string;
  timeFormat: TimeFormat;
  weekStart: WeekStart;
  notificationsEnabled: boolean;
  emailNotifications: boolean;
}

export interface WorkspaceMember {
  id: string;
  userId: string;
  workspaceId: string;
  role: "OWNER" | "ADMIN" | "MEMBER" | "VIEWER";
  joinedAt: Date;
  user: {
    id: string;
    name: string | null;
    email: string;
    avatarUrl: string | null;
  };
}

export interface Application {
  id: string;
  name: string;
  description: string | null;
  url: string;
  iconUrl: string | null;
  logoUrl: string | null;
  folderId: string | null;
  workspaceId: string;
  categoryId: string | null;
  isFavorite: boolean;
  isPinned: boolean;
  launchCount: number;
  lastLaunchedAt: Date | null;
  metadata: Record<string, unknown> | null;
  createdAt: Date;
  updatedAt: Date;
  folder?: Folder | null;
  category?: Category | null;
  tags?: Tag[];
}

export interface Folder {
  id: string;
  name: string;
  description: string | null;
  icon: string | null;
  color: string | null;
  parentId: string | null;
  workspaceId: string;
  order: number;
  createdAt: Date;
  updatedAt: Date;
  children?: Folder[];
  apps?: Application[];
}

export interface Tag {
  id: string;
  name: string;
  color: string;
  workspaceId: string;
  createdAt: Date;
}

export interface Category {
  id: string;
  name: string;
  description: string | null;
  icon: string | null;
  color: string | null;
  workspaceId: string;
  order: number;
  createdAt: Date;
}

export interface Project {
  id: string;
  name: string;
  description: string | null;
  icon: string | null;
  color: string | null;
  workspaceId: string;
  isArchived: boolean;
  startDate: Date | null;
  endDate: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface Company {
  id: string;
  name: string;
  domain: string | null;
  logoUrl: string | null;
  description: string | null;
  workspaceId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Shortcut {
  id: string;
  userId: string;
  name: string;
  key: string;
  action: "OPEN_APP" | "OPEN_URL" | "RUN_COMMAND" | "SEARCH" | "NEW_TAB";
  targetId: string | null;
  targetType: "app" | "url" | "command" | null;
  order: number;
  isGlobal: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Notification {
  id: string;
  userId: string;
  type: "INFO" | "SUCCESS" | "WARNING" | "ERROR" | "INVITATION" | "MENTION" | "SYSTEM";
  title: string;
  message: string | null;
  data: Record<string, unknown> | null;
  readAt: Date | null;
  createdAt: Date;
}

export interface Activity {
  id: string;
  userId: string;
  workspaceId: string | null;
  type: "CREATED" | "UPDATED" | "DELETED" | "LAUNCHED" | "FAVORITED" | "SHARED" | "LOGIN" | "LOGOUT";
  entityType: string;
  entityId: string;
  metadata: Record<string, unknown> | null;
  ipAddress: string | null;
  userAgent: string | null;
  createdAt: Date;
  user?: {
    id: string;
    name: string | null;
    avatarUrl: string | null;
  };
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: Record<string, unknown>;
  };
}

export type WorkspaceRole = "OWNER" | "ADMIN" | "MEMBER" | "VIEWER";
export type Plan = "FREE" | "PRO" | "TEAM" | "ENTERPRISE";
export type ActivityType = "CREATED" | "UPDATED" | "DELETED" | "LAUNCHED" | "FAVORITED" | "SHARED" | "LOGIN" | "LOGOUT";
export type NotificationType = "INFO" | "SUCCESS" | "WARNING" | "ERROR" | "INVITATION" | "MENTION" | "SYSTEM";
export type ShortcutAction = "OPEN_APP" | "OPEN_URL" | "RUN_COMMAND" | "SEARCH" | "NEW_TAB";