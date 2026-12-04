import type { MemberRole } from "@/types/database";

// ─── Permission keys ──────────────────────────────────────────────────────────
export type Permission =
  // Business settings
  | "business:read"
  | "business:update"
  | "business:delete"
  | "business:publish"
  // Team
  | "team:read"
  | "team:invite"
  | "team:remove"
  | "team:change_role"
  // Products
  | "products:read"
  | "products:create"
  | "products:update"
  | "products:delete"
  // Customers
  | "customers:read"
  | "customers:create"
  | "customers:update"
  | "customers:delete"
  // Enquiries
  | "enquiries:read"
  | "enquiries:update_status"
  | "enquiries:add_note"
  | "enquiries:delete"
  // Orders
  | "orders:read"
  | "orders:create"
  | "orders:update_status"
  | "orders:delete"
  // Analytics
  | "analytics:read"
  // Subscription
  | "subscription:read";

// ─── Role → permissions matrix ────────────────────────────────────────────────
const ROLE_PERMISSIONS: Record<MemberRole, Permission[]> = {
  owner: [
    "business:read","business:update","business:delete","business:publish",
    "team:read","team:invite","team:remove","team:change_role",
    "products:read","products:create","products:update","products:delete",
    "customers:read","customers:create","customers:update","customers:delete",
    "enquiries:read","enquiries:update_status","enquiries:add_note","enquiries:delete",
    "orders:read","orders:create","orders:update_status","orders:delete",
    "analytics:read",
    "subscription:read",
  ],
  admin: [
    "business:read","business:update","business:publish",
    "team:read","team:invite","team:remove",
    "products:read","products:create","products:update","products:delete",
    "customers:read","customers:create","customers:update","customers:delete",
    "enquiries:read","enquiries:update_status","enquiries:add_note","enquiries:delete",
    "orders:read","orders:create","orders:update_status","orders:delete",
    "analytics:read",
    "subscription:read",
  ],
  manager: [
    "business:read",
    "team:read",
    "products:read","products:create","products:update",
    "customers:read","customers:create","customers:update",
    "enquiries:read","enquiries:update_status","enquiries:add_note",
    "orders:read","orders:create","orders:update_status",
    "analytics:read",
    "subscription:read",
  ],
  staff: [
    "business:read",
    "team:read",
    "products:read",
    "customers:read",
    "enquiries:read","enquiries:add_note",
    "orders:read",
  ],
};

// ─── Public API ───────────────────────────────────────────────────────────────
export function can(role: MemberRole | null | undefined, permission: Permission): boolean {
  if (!role) return false;
  return ROLE_PERMISSIONS[role]?.includes(permission) ?? false;
}

export function canAny(role: MemberRole | null | undefined, permissions: Permission[]): boolean {
  return permissions.some((p) => can(role, p));
}

export function canAll(role: MemberRole | null | undefined, permissions: Permission[]): boolean {
  return permissions.every((p) => can(role, p));
}

export function getRolePermissions(role: MemberRole): Permission[] {
  return ROLE_PERMISSIONS[role] ?? [];
}

export const ROLE_LABELS: Record<MemberRole, string> = {
  owner:   "Owner",
  admin:   "Admin",
  manager: "Manager",
  staff:   "Staff",
};

export const ROLE_DESCRIPTIONS: Record<MemberRole, string> = {
  owner:   "Full access including billing and team management",
  admin:   "Manage all business operations, cannot transfer ownership",
  manager: "Manage enquiries, orders and customers",
  staff:   "View-only access to core business data",
};

// Roles an owner/admin can assign (cannot assign owner role to others)
export const ASSIGNABLE_ROLES: MemberRole[] = ["admin", "manager", "staff"];
