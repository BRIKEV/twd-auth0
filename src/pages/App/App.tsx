import { useLoaderData } from "react-router";
import LogoutButton from "@/components/LogoutButton";
import { NotesPanel } from "@/components/Notes";
import PageShell from "@/components/PageShell";
import Profile from "@/components/Profile";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { loaderApp } from "./loader";

function App() {
  const { user, notes } = useLoaderData<typeof loaderApp>();

  return (
    <PageShell actions={<LogoutButton />}>
      <h1 className="text-4xl font-medium tracking-tight sm:text-5xl">Authenticated area</h1>
      <p className="mt-4 max-w-xl text-lg text-foreground/85">
        You are signed in with Auth0. Your session lives in the backend, and this page never sees a token.
      </p>

      <div className="mt-10 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <Card>
          <CardHeader>
            <CardTitle>
              <h2 className="text-2xl font-medium tracking-tight">Profile</h2>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Profile name={user.name} email={user.email} picture={user.picture} />
          </CardContent>
        </Card>

        <NotesPanel notes={notes} />
      </div>
    </PageShell>
  );
}

export default App;
