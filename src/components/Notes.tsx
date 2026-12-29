import { useEffect, useRef } from "react";
import { useFetcher } from "react-router";
import type { Note } from "@/api/notes";
import type { actionApp } from "@/pages/App/actions";
import { Button } from "./ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";

interface NotesProps {
  notes: Note[];
}

export function NotesPanel({ notes }: NotesProps) {
  const fetcher = useFetcher<typeof actionApp>();
  const formRef = useRef<HTMLFormElement>(null);

  const isSaving = fetcher.state !== "idle";
  // The action answers before the page has loaded the notes again: wait for both.
  const error = !isSaving && fetcher.data && !fetcher.data.ok ? fetcher.data.error : undefined;

  // Empty the form once the note is saved. After an error it keeps the text.
  useEffect(() => {
    if (fetcher.state === "idle" && fetcher.data?.ok) {
      formRef.current?.reset();
    }
  }, [fetcher.state, fetcher.data]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <h2 className="text-2xl font-medium tracking-tight">Notes</h2>
        </CardTitle>
        <CardDescription className="text-base">Only you can see them.</CardDescription>
      </CardHeader>

      <CardContent className="space-y-6">
        <fetcher.Form ref={formRef} method="post" className="space-y-4">
          <input type="hidden" name="_action" value="create-note" />
          <label className="block space-y-1.5">
            <span className="text-sm font-medium">Title</span>
            <input className="field" name="title" disabled={isSaving} required />
          </label>
          <label className="block space-y-1.5">
            <span className="text-sm font-medium">Content (optional)</span>
            <textarea className="field" rows={3} name="content" disabled={isSaving} />
          </label>
          {error ? (
            <p role="alert" className="text-destructive">
              {error}
            </p>
          ) : null}
          <Button size="lg" type="submit" disabled={isSaving}>
            {isSaving ? "Saving..." : "Add note"}
          </Button>
        </fetcher.Form>

        {notes.length === 0 ? (
          <p className="border-t border-border pt-5 text-muted-foreground">No notes yet. Add your first one.</p>
        ) : (
          <ul className="divide-y divide-border border-t border-border">
            {notes.map((note) => (
              <li key={note.id} className="py-4">
                <h3 className="font-medium">{note.title}</h3>
                {note.content ? (
                  <p className="mt-1 whitespace-pre-wrap text-muted-foreground">{note.content}</p>
                ) : null}
                {note.createdAt ? (
                  <time dateTime={note.createdAt} className="mt-2 block font-mono text-xs text-muted-foreground">
                    {new Date(note.createdAt).toLocaleString()}
                  </time>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
