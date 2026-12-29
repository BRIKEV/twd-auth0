import { startTransition, useState } from "react";
import { Lock, Search } from "lucide-react";
import { useFetcher, useLoaderData } from "react-router";
import { ROLES, type Member, type Role } from "@/api/members";
import Avatar from "@/components/Avatar";
import PageShell from "@/components/PageShell";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { actionTeam } from "./actions";
import type { loaderTeam } from "./loader";
import RoleBadge from "./RoleBadge";
import RoleDialog from "./RoleDialog";
import { memberName, ROLE_LABELS } from "./roles";

type RoleFilter = Role | "all";
type RoleChange = { member: Member; role: Role };

const FILTERS: { value: RoleFilter; label: string }[] = [
  { value: "all", label: "All" },
  ...ROLES.map((role) => ({ value: role, label: `${ROLE_LABELS[role]}s` })),
];

function TeamPage() {
  const { user, members, canUpdate } = useLoaderData<typeof loaderTeam>();
  const fetcher = useFetcher<typeof actionTeam>();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<RoleFilter>("all");
  const [change, setChange] = useState<RoleChange | null>(null);
  const [seenResult, setSeenResult] = useState(fetcher.data);

  const text = search.trim().toLowerCase();
  const found = members.filter((member) =>
    [member.name, member.email].some((value) => value?.toLowerCase().includes(text) ?? text === "")
  );
  const visible = found.filter((member) => filter === "all" || member.role === filter);
  const result = !change && fetcher.data !== seenResult ? fetcher.data : undefined;

  const askForChange = (member: Member, role: Role) => {
    setSeenResult(fetcher.data); // hides the message of the previous change
    setChange({ member, role });
  };

  const saveChange = async ({ member, role }: RoleChange) => {
    await fetcher.submit({ id: member.id, role }, { method: "post" });
    // React Router updates the list in a transition. Closing the dialog in another
    // one keeps the message from appearing before the new role.
    startTransition(() => setChange(null));
  };

  return (
    <PageShell signedIn>
      <h1 className="text-4xl font-medium tracking-tight sm:text-5xl">Team access</h1>
      <p className="mt-4 max-w-xl text-lg text-foreground/85">
        Everyone who has signed in, and what they can do here.
      </p>

      {canUpdate ? null : (
        <p className="mt-6 flex items-center gap-3 rounded-md border border-border bg-card px-4 py-3">
          <Lock aria-hidden="true" className="size-5 shrink-0 text-lavender" />
          Read-only access. Only an admin can change roles.
        </p>
      )}

      <div className="mt-8 flex flex-wrap items-end justify-between gap-4">
        <label className="block w-full space-y-1.5 sm:w-80">
          <span className="text-sm font-medium">Search members</span>
          <span className="relative block">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <input
              type="search"
              className="field pl-9"
              placeholder="Name or email"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </span>
        </label>

        <fieldset className="flex rounded-full border border-input p-1">
          <legend className="sr-only">Filter by role</legend>
          {FILTERS.map(({ value, label }) => (
            <label
              key={value}
              className="cursor-pointer rounded-full px-3 py-1.5 text-sm font-medium transition-colors hover:text-lavender has-checked:bg-primary has-checked:text-primary-foreground has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring sm:px-4"
            >
              <input
                type="radio"
                name="role-filter"
                className="sr-only"
                checked={filter === value}
                onChange={() => setFilter(value)}
              />
              {label}
            </label>
          ))}
        </fieldset>
      </div>

      <div className="mt-5 flex min-h-12 flex-wrap items-center justify-between gap-x-6 gap-y-2">
        <p aria-live="polite" className="text-muted-foreground">
          Showing {visible.length} of {members.length} members
        </p>
        {result ? (
          <p
            role={result.ok ? "status" : "alert"}
            className={cn(
              "rounded-md border bg-card px-4 py-2 animate-in fade-in slide-in-from-top-2",
              result.ok ? "border-mint/60 text-mint" : "border-destructive/70 text-destructive"
            )}
          >
            {result.message}
          </p>
        ) : null}
      </div>

      <div className="mt-3 overflow-hidden rounded-lg border border-border bg-card">
        {visible.length > 0 ? (
          <table className="w-full text-left">
            <caption className="sr-only">Members and their roles</caption>
            <thead className="border-b border-border text-sm text-muted-foreground">
              <tr>
                <th scope="col" className="px-4 py-3 font-medium sm:px-6">
                  Member
                </th>
                <th scope="col" className="w-36 px-4 py-3 font-medium sm:w-56 sm:px-6">
                  Role
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {visible.map((member) => (
                <tr key={member.id} className="transition-colors hover:bg-accent/40">
                  <th scope="row" className="px-4 py-2.5 font-normal sm:px-6">
                    <span className="flex items-center gap-3">
                      <Avatar
                        name={memberName(member)}
                        picture={member.picture ?? undefined}
                        className="hidden size-9 text-sm sm:grid"
                      />
                      <span className="min-w-0">
                        <span className="block font-medium">
                          {memberName(member)}
                          {member.id === user.id ? <span className="text-lavender"> (you)</span> : null}
                        </span>
                        <span className="block text-sm break-all text-muted-foreground">{member.email}</span>
                      </span>
                    </span>
                  </th>
                  <td className="px-4 py-2.5 sm:px-6">
                    {canUpdate && member.id !== user.id ? (
                      <select
                        aria-label={`Role of ${memberName(member)}`}
                        className="field w-auto cursor-pointer py-1.5"
                        value={member.role}
                        onChange={(event) => askForChange(member, event.target.value as Role)}
                      >
                        {ROLES.map((role) => (
                          <option key={role} value={role}>
                            {ROLE_LABELS[role]}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <RoleBadge role={member.role} />
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="px-6 py-14 text-center">
            <p className="text-lg font-medium">No members match</p>
            <p className="mt-1 text-muted-foreground">Try another name, or look in every role.</p>
            <Button
              variant="outline"
              className="mt-5 bg-transparent"
              onClick={() => {
                setSearch("");
                setFilter("all");
              }}
            >
              Clear filters
            </Button>
          </div>
        )}
      </div>

      {change ? (
        <RoleDialog
          member={change.member}
          role={change.role}
          isSaving={fetcher.state !== "idle"}
          onCancel={() => setChange(null)}
          onConfirm={() => saveChange(change)}
        />
      ) : null}
    </PageShell>
  );
}

export default TeamPage;
