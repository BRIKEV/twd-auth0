import type { Member, Role } from "@/api/members";

export const ROLE_LABELS: Record<Role, string> = {
  admin: "Admin",
  editor: "Editor",
  viewer: "Viewer",
};

export const memberName = (member: Member) => member.name ?? member.email ?? member.id;
