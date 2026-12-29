import { isAxiosError } from "axios";
import { redirect, type ActionFunctionArgs } from "react-router";
import { updateMemberRole, type Role } from "@/api/members";
import { memberName, ROLE_LABELS } from "./roles";

export async function actionTeam({ request }: ActionFunctionArgs) {
  const formData = await request.formData();
  const id = String(formData.get("id"));
  const role = formData.get("role") as Role;

  try {
    const member = await updateMemberRole(id, role);
    return { ok: true, message: `${memberName(member)} now has the ${ROLE_LABELS[member.role]} role.` } as const;
  } catch (error) {
    const response = isAxiosError<{ error?: string }>(error) ? error.response : undefined;
    if (response?.status === 401) {
      return redirect("/login");
    }
    // The BFF explains a 403 or a 404. Returning it, instead of throwing, lets the
    // loader run again, so the page shows what the user is still allowed to do.
    return {
      ok: false,
      message: response?.data?.error ?? "The role could not be changed. Try again.",
    } as const;
  }
}
