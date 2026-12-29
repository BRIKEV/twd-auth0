import { isAxiosError } from "axios";
import { redirect, type ActionFunctionArgs } from "react-router";
import { createNote } from "@/api/notes";

export async function actionApp({ request }: ActionFunctionArgs) {
  const formData = await request.formData();
  const intent = formData.get("_action");

  if (intent !== "create-note") {
    return null;
  }

  const title = String(formData.get("title") ?? "").trim();
  const content = String(formData.get("content") ?? "");

  if (!title) {
    return { ok: false, error: "Title is required" } as const;
  }

  try {
    const note = await createNote({ title, content });
    return { ok: true, note } as const;
  } catch (error) {
    // The session can end while the page is open.
    if (isAxiosError(error) && error.response?.status === 401) {
      return redirect("/login");
    }
    return { ok: false, error: "The note could not be saved. Try again." } as const;
  }
}
