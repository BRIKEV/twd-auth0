import type { ReactNode } from "react";
import { NavLink, useNavigation } from "react-router";
import { cn } from "@/lib/utils";
import LogoutButton from "./LogoutButton";

interface PageShellProps {
  signedIn?: boolean;
  children: ReactNode;
}

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    "border-b-2 py-1 transition-colors hover:text-lavender",
    isActive ? "border-lavender" : "border-transparent text-foreground/80"
  );

function PageShell({ signedIn, children }: PageShellProps) {
  const isNavigating = useNavigation().state === "loading";

  return (
    <div className="relative isolate flex min-h-screen flex-col overflow-x-clip bg-background text-foreground">
      <div aria-hidden="true" className="glow pointer-events-none absolute inset-x-0 top-0 -z-10 h-96" />
      <header className="relative border-b border-white/15 bg-background/70">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-8 gap-y-3 px-6 py-3">
          <span className="text-lg font-medium tracking-tight">
            Notes <span className="text-lavender">behind login</span>
          </span>
          {signedIn ? (
            <>
              <nav aria-label="Main" className="order-last flex w-full gap-6 sm:order-none sm:w-auto">
                <NavLink to="/" end className={navLinkClass}>
                  Notes
                </NavLink>
                <NavLink to="/team" className={navLinkClass}>
                  Team
                </NavLink>
              </nav>
              <div className="ml-auto">
                <LogoutButton />
              </div>
            </>
          ) : null}
        </div>
        {isNavigating ? (
          <div aria-hidden="true" className="absolute inset-x-0 -bottom-px h-0.5 animate-pulse bg-lavender" />
        ) : null}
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
