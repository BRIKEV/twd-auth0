import type { ReactNode } from "react";

interface PageShellProps {
  actions?: ReactNode;
  children: ReactNode;
}

function PageShell({ actions, children }: PageShellProps) {
  return (
    <div className="relative isolate flex min-h-screen flex-col overflow-x-clip bg-background text-foreground">
      <div aria-hidden="true" className="glow pointer-events-none absolute inset-x-0 top-0 -z-10 h-96" />
      <header className="border-b border-white/15 bg-background/70">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-3 px-6 py-3">
          <span className="text-lg font-medium tracking-tight">
            Notes <span className="text-lavender">behind login</span>
          </span>
          {actions ? <div className="ml-auto">{actions}</div> : null}
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-10 sm:py-14">{children}</main>
      <footer className="border-t border-border">
        <p className="mx-auto max-w-6xl px-6 py-5 text-sm text-muted-foreground">
          A TWD example app. Not affiliated with Auth0.
        </p>
      </footer>
    </div>
  );
}

export default PageShell;
