import { beforeEach, describe, it, afterEach } from "twd-js/runner";
import { twd, screenDom, userEvent, expect } from "twd-js";
import type { Role } from "@/api/members";
import { mockSignedIn } from "./authUtils";
import membersMock from "./mocks/members.json";

const VIEWER_PERMISSIONS = ["read:members"];

const lena = membersMock.members.find((member) => member.id === "auth0|lena")!;

const mockMembers = (response = membersMock) =>
  twd.mockRequest("getMembers", {
    url: "/api/members",
    method: "GET",
    status: 200,
    response,
  });

const membersWith = (id: string, role: Role) =>
  membersMock.members.map((member) => (member.id === id ? { ...member, role } : member));

describe("Team access", () => {
  beforeEach(async () => {
    twd.clearRequestMockRules();
    await mockSignedIn();
  });

  afterEach(() => {
    twd.clearRequestMockRules();
  });

  it("should find members by name and by role", async () => {
    await mockMembers();
    await twd.visit("/team");
    await screenDom.findByText("Showing 8 of 8 members");

    await userEvent.click(await screenDom.findByRole("radio", { name: "Editors" }));
    await screenDom.findByText("Showing 2 of 8 members");
    twd.should(await screenDom.findByText("Chloe Martin"), "be.visible");
    twd.should(await screenDom.findByText("Grace Kim"), "be.visible");

    await userEvent.type(await screenDom.findByLabelText("Search members"), "lena");
    twd.should(await screenDom.findByText("No members match"), "be.visible");

    await userEvent.click(await screenDom.findByRole("radio", { name: "All" }));
    twd.should(await screenDom.findByText("lena@example.com"), "be.visible");
    await screenDom.findByText("Showing 1 of 8 members");
  });

  it("should let an admin change a role after confirming it", async () => {
    await mockMembers();
    await twd.mockRequest("updateRole", {
      url: "/api/members/auth0%7Clena",
      method: "PATCH",
      status: 200,
      response: { member: { ...lena, role: "editor" } },
    });
    await twd.visit("/team");
    await userEvent.selectOptions(await screenDom.findByLabelText("Role of Lena Novak"), "Editor");

    const dialog = await screenDom.findByRole("dialog", { name: "Change the role of Lena Novak?" });
    twd.should(dialog, "be.visible");

    // React Router runs the loader again after the action.
    await mockMembers({ ...membersMock, members: membersWith(lena.id, "editor") });
    await userEvent.click(await screenDom.findByRole("button", { name: "Change role" }));

    const rule = await twd.waitForRequest("updateRole");
    expect(rule.request).to.deep.equal({ role: "editor" });
    twd.should(await screenDom.findByRole("status"), "have.text", "Lena Novak now has the Editor role.");
    twd.should(await screenDom.findByLabelText("Role of Lena Novak"), "have.value", "editor");
  });

  it("should keep the role when the change is cancelled", async () => {
    await mockMembers();
    await twd.visit("/team");
    const select = await screenDom.findByLabelText("Role of Omar Haddad");
    await userEvent.selectOptions(select, "Viewer");
    twd.should(await screenDom.findByText("They will no longer be able to change roles."), "be.visible");

    await userEvent.click(await screenDom.findByRole("button", { name: "Cancel" }));

    await twd.waitFor(() => {
      expect(screenDom.queryByRole("dialog")).to.equal(null);
    });
    twd.should(select, "have.value", "admin");
    twd.should(select, "be.focused");
  });

  it("should show a viewer the roles without a way to change them", async () => {
    await mockSignedIn({ id: "auth0|bruno", name: "Bruno Costa", email: "bruno@example.com" });
    await mockMembers({ ...membersMock, permissions: VIEWER_PERMISSIONS });
    await twd.visit("/team");

    twd.should(await screenDom.findByText("Read-only access. Only an admin can change roles."), "be.visible");
    await userEvent.type(await screenDom.findByLabelText("Search members"), "omar");
    await screenDom.findByText("Showing 1 of 8 members");
    twd.should(await screenDom.findByText("Admin"), "be.visible");
    expect(screenDom.queryAllByRole("combobox")).to.have.length(0);
  });

  it("should become read-only when the API answers 403", async () => {
    await mockMembers();
    await twd.mockRequest("updateRole", {
      url: "/api/members/auth0%7Clena",
      method: "PATCH",
      status: 403,
      response: { error: "Only an admin can change roles." },
    });
    await twd.visit("/team");
    await userEvent.selectOptions(await screenDom.findByLabelText("Role of Lena Novak"), "Admin");

    // Another admin took the role away while this page was open.
    await mockMembers({ members: membersWith("auth0|ana", "viewer"), permissions: VIEWER_PERMISSIONS });
    await userEvent.click(await screenDom.findByRole("button", { name: "Change role" }));

    twd.should(await screenDom.findByRole("alert"), "have.text", "Only an admin can change roles.");
    twd.should(await screenDom.findByText("Read-only access. Only an admin can change roles."), "be.visible");
    expect(screenDom.queryAllByRole("combobox")).to.have.length(0);
  });
});
