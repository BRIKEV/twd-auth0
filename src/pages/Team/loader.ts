import { isAxiosError } from "axios";
import { redirect } from "react-router";
import { getSession } from "@/api/auth";
import { fetchMembers } from "@/api/members";

export const loaderTeam = async () => {
  const session = await getSession();
  if (!session.isAuthenticated) {
    return redirect("/login");
  }

  try {
    const { members, permissions } = await fetchMembers();
    return { user: session.user, members, canUpdate: permissions.includes("update:members") };
  } catch (error) {
    if (isAxiosError(error) && error.response?.status === 401) {
      return redirect("/login");
    }
    throw error;
  }
};
