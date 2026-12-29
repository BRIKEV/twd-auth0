import PageShell from "@/components/PageShell";
import { Button } from "@/components/ui/button";

function ErrorPage() {
  return (
    <PageShell>
      <h1 className="text-4xl font-medium tracking-tight">Something went wrong</h1>
      <p className="mt-4 max-w-xl text-lg text-foreground/85">
        The server did not answer as expected. Your session may still be active.
      </p>
      <Button size="lg" className="mt-8" asChild>
        <a href="/">Try again</a>
      </Button>
    </PageShell>
  );
}

export default ErrorPage;
