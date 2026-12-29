import { beforeEach, describe, it, afterEach } from "twd-js/runner";
import { twd, screenDom, expect } from "twd-js";
import { mockNotes, mockSignedIn, mockSignedOut } from "./authUtils";

describe("Login", () => {
  beforeEach(() => {
    twd.clearRequestMockRules();
  });

  afterEach(() => {
    twd.clearRequestMockRules();
  });

  it("should send a signed-out user to the login", async () => {
    await mockSignedOut();
    await twd.visit("/");

    const heading = await screenDom.findByRole("heading", { name: "Sign in to continue" });
    twd.should(heading, "be.visible");
    await twd.url().should("eq", `${window.location.origin}/login`);

    // The link starts the real login in the BFF, so the test checks it and stops here.
    const loginLink = await screenDom.findByRole("link", { name: "Log In" });
    twd.should(loginLink, "have.attr", "href", "/auth/login");
  });

  it("should send a signed-in user from the login to the notes", async () => {
    await mockSignedIn();
    await mockNotes();
    await twd.visit("/login");

    const heading = await screenDom.findByRole("heading", { name: "Authenticated area", level: 1 });
    twd.should(heading, "be.visible");
  });

  it("should log out with a POST to the BFF", async () => {
    await mockSignedIn();
    await mockNotes();
    await twd.visit("/");

    const button = await screenDom.findByRole("button", { name: "Log Out" });
    const form = button.closest("form")!;
    expect(form.getAttribute("action")).to.equal("/auth/logout");
    expect(form.method).to.equal("post");
  });
});
