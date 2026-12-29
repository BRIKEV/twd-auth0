import LoginButton from "@/components/LoginButton";
import PageShell from "@/components/PageShell";

function LoginPage() {
  return (
    <PageShell>
      <div className="mx-auto max-w-2xl py-12 text-center sm:py-20">
        <h1 className="text-5xl font-medium leading-[1.05] tracking-tight sm:text-6xl">Sign in to continue</h1>
        <p className="mx-auto mt-6 max-w-xl text-lg text-foreground/85">
          Your notes are private. Auth0 checks who you are, then brings you back here.
        </p>
        <div className="mt-10">
          <LoginButton />
        </div>
      </div>
    </PageShell>
  );
}

export default LoginPage;
