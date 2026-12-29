import { beforeEach, describe, it, afterEach } from "twd-js/runner";
import { twd, screenDom, userEvent, expect } from "twd-js";
import { mockNotes, mockSignedIn, mockSignedOut } from "./authUtils";
import noteCreatedMock from "./mocks/noteCreated.json";
import notesMock from "./mocks/notes.json";
import userMock from "./mocks/user.json";

const picture = "data:image/svg+xml;base64,PHN2ZyB4bWxucz0naHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmcnIHZpZXdCb3g9JzAgMCAxIDEnPjxwYXRoIGZpbGw9JyNkNGExZmYnIGQ9J00wIDBoMXYxSDB6Jy8+PC9zdmc+";

describe("Notes page", () => {
  beforeEach(() => {
    twd.clearRequestMockRules();
  });

  afterEach(() => {
    twd.clearRequestMockRules();
  });

  it("should show the profile and an empty list", async () => {
    await mockSignedIn({ ...userMock, picture });
    await mockNotes();
    await twd.visit("/");
    await twd.waitForRequests(["me", "getNotes"]);

    const heading = await screenDom.findByRole("heading", { name: "Authenticated area", level: 1 });
    twd.should(heading, "be.visible");
    twd.should(await screenDom.findByText("ana@example.com"), "be.visible");
    const avatar = await screenDom.findByRole("img", { name: "Ana Ruiz" });
    twd.should(avatar, "have.attr", "src", picture);
    twd.should(await screenDom.findByText("No notes yet. Add your first one."), "be.visible");
  });

  it("should add a note and show it in the list", async () => {
    await mockSignedIn();
    await mockNotes(notesMock);
    await twd.mockRequest("createNote", {
      url: "/api/notes",
      method: "POST",
      status: 201,
      response: noteCreatedMock,
    });
    await twd.visit("/");
    await screenDom.findByRole("heading", { name: "Rotate the client secret" });

    // React Router runs the loader again after the action.
    await mockNotes({ notes: [noteCreatedMock.note, ...notesMock.notes] });
    await userEvent.type(await screenDom.findByLabelText("Title"), "New Note");
    await userEvent.type(await screenDom.findByLabelText("Content (optional)"), "This is a new note.");
    await userEvent.click(await screenDom.findByRole("button", { name: "Add note" }));

    const rule = await twd.waitForRequest("createNote");
    expect(rule.request).to.deep.equal({
      title: "New Note",
      content: "This is a new note.",
    });
    twd.should(await screenDom.findByRole("heading", { name: "New Note" }), "be.visible");
    await twd.waitFor(async () => {
      twd.should(await screenDom.findByLabelText("Title"), "have.value", "");
    });
  });

  it("should reject a title with only spaces", async () => {
    await mockSignedIn();
    await mockNotes();
    await twd.visit("/");

    await userEvent.type(await screenDom.findByLabelText("Title"), "   ");
    await userEvent.click(await screenDom.findByRole("button", { name: "Add note" }));

    twd.should(await screenDom.findByRole("alert"), "have.text", "Title is required");
  });

  it("should keep the text when the note cannot be saved", async () => {
    await mockSignedIn();
    await mockNotes();
    await twd.mockRequest("createNote", {
      url: "/api/notes",
      method: "POST",
      status: 500,
      response: "Internal Server Error",
      responseHeaders: { "Content-Type": "text/html" },
    });
    await twd.visit("/");

    await userEvent.type(await screenDom.findByLabelText("Title"), "New Note");
    await userEvent.click(await screenDom.findByRole("button", { name: "Add note" }));

    const alert = await screenDom.findByRole("alert");
    twd.should(alert, "have.text", "The note could not be saved. Try again.");
    twd.should(await screenDom.findByLabelText("Title"), "have.value", "New Note");
  });

  it("should go to the login when the session ends while adding a note", async () => {
    await mockSignedIn();
    await mockNotes();
    await twd.mockRequest("createNote", {
      url: "/api/notes",
      method: "POST",
      status: 401,
      response: "Unauthorized",
      responseHeaders: { "Content-Type": "text/plain" },
    });
    await twd.visit("/");
    await userEvent.type(await screenDom.findByLabelText("Title"), "New Note");

    await mockSignedOut();
    await userEvent.click(await screenDom.findByRole("button", { name: "Add note" }));

    const heading = await screenDom.findByRole("heading", { name: "Sign in to continue" });
    twd.should(heading, "be.visible");
    await twd.url().should("eq", `${window.location.origin}/login`);
  });

  it("should show an error, not the login, when the session check fails", async () => {
    await twd.mockRequest("me", {
      url: "/api/me",
      method: "GET",
      status: 500,
      response: "Internal Server Error",
      responseHeaders: { "Content-Type": "text/html" },
    });
    await twd.visit("/");

    const heading = await screenDom.findByRole("heading", { name: "Something went wrong" });
    twd.should(heading, "be.visible");
  });
});
