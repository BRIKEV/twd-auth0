import type { Role } from "@/api/members";
import { cn } from "@/lib/utils";
import { ROLE_LABELS } from "./roles";

const styles: Record<Role, string> = {
  admin: "border-lavender bg-lavender text-background",
  editor: "border-mint/60 text-mint",
  viewer: "border-input text-foreground/85",
};

function RoleBadge({ role }: { role: Role }) {
  return (
    <span className={cn("inline-block rounded-full border px-3 py-0.5 text-sm font-medium", styles[role])}>
      {ROLE_LABELS[role]}
    </span>
  );
}

export default RoleBadge;
