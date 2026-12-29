import { api } from "./client";

export const ROLES = ["admin", "editor", "viewer"] as const;

export type Role = (typeof ROLES)[number];

export type Member = {
  id: string;
  name: string | null;
  email: string | null;
  picture: string | null;
  role: Role;
};

export type Permission = "read:members" | "update:members";

export async function fetchMembers() {
  const { data } = await api.get<{ members: Member[]; permissions: Permission[] }>("/api/members");
  return data;
}

export async function updateMemberRole(id: string, role: Role) {
  // Auth0 ids have a pipe, as in auth0|abc123.
  const { data } = await api.patch<{ member: Member }>(`/api/members/${encodeURIComponent(id)}`, { role });
  return data.member;
}
