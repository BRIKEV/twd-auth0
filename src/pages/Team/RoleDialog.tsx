import { useId, useLayoutEffect, useRef } from "react";
import { ArrowRight } from "lucide-react";
import type { Member, Role } from "@/api/members";
import { Button } from "@/components/ui/button";
import RoleBadge from "./RoleBadge";
import { memberName } from "./roles";

interface RoleDialogProps {
  member: Member;
  role: Role;
  isSaving: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

const consequence = (member: Member, role: Role) => {
  if (role === "admin") return "Admins can change the role of every other member, including yours.";
  if (member.role === "admin") return "They will no longer be able to change roles.";
  return "They will still be able to see the team, but not to change roles.";
};

function RoleDialog({ member, role, isSaving, onCancel, onConfirm }: RoleDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  // Closing it before it is removed gives the focus back to the select.
  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        if (!isSaving) onCancel();
      }}
      className="m-auto w-[min(28rem,calc(100vw-2rem))] rounded-lg border border-border bg-popover p-6 text-popover-foreground shadow-2xl backdrop:bg-black/65"
    >
      <h2 id={titleId} className="text-2xl font-medium tracking-tight">
        Change the role of {memberName(member)}?
      </h2>
      <p className="mt-5 flex items-center gap-3">
        <RoleBadge role={member.role} />
        <ArrowRight aria-label="to" className="size-4 text-muted-foreground" />
        <RoleBadge role={role} />
      </p>
      <p className="mt-4 text-foreground/85">{consequence(member, role)}</p>
      <div className="mt-7 flex justify-end gap-3">
        <Button variant="outline" size="lg" className="bg-transparent" disabled={isSaving} onClick={onCancel}>
          Cancel
        </Button>
        <Button size="lg" disabled={isSaving} onClick={onConfirm}>
          {isSaving ? "Saving..." : "Change role"}
        </Button>
      </div>
    </dialog>
  );
}

export default RoleDialog;
