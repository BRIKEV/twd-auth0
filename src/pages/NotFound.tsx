import { Link } from "react-router";
import PageShell from "@/components/PageShell";
import { Button } from "@/components/ui/button";

function NotFound() {
  return (
    <PageShell>
      <h1 className="text-4xl font-medium tracking-tight">Page not found</h1>
      <Button size="lg" className="mt-8" asChild>
        <Link to="/">Go home</Link>
      </Button>
    </PageShell>
  );
}

export default NotFound;
