import { twd } from "twd-js";
import type { User } from "@/api/auth";
import userMock from "./mocks/user.json";

/**
 * Signed in: the BFF finds a session and answers with its user.
 * There is no Auth0 SDK in the frontend, so this is all the app ever sees of a login.
 */
export const mockSignedIn = (user: User = userMock) =>
  twd.mockRequest("me", {
    url: "/api/me",
    method: "GET",
    status: 200,
    response: user,
  });

/** Signed out, or the session ended. Express answers with plain text, not JSON. */
export const mockSignedOut = () =>
  twd.mockRequest("me", {
    url: "/api/me",
    method: "GET",
    status: 401,
    response: "Unauthorized",
    responseHeaders: { "Content-Type": "text/plain" },
  });

export const mockNotes = (response: unknown = { notes: [] }) =>
  twd.mockRequest("getNotes", {
    url: "/api/notes",
    method: "GET",
    status: 200,
    response,
  });
