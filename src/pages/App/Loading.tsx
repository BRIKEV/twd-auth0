import PageShell from "@/components/PageShell";

function Loading() {
  return (
    <PageShell>
      <p role="status" className="flex items-center gap-3 text-lg">
        <span aria-hidden="true" className="size-5 animate-spin rounded-full border-2 border-white/25 border-t-lavender" />
        Loading your session...
      </p>
    </PageShell>
  );
}

export default Loading;
