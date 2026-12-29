import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import nock from "nock";
import supertest from "supertest";
import type TestAgent from "supertest/lib/agent";
import { eq } from "drizzle-orm";
import app from "../app";
import { getSession } from "./utils/auth";
import { db } from "../db/client";
import { notes, users } from "../db/schema";

const lena = { id: "auth0|lena", name: "Lena Novak", email: "lena@example.com" };

describe("members tests", () => {
  let request: TestAgent;
  beforeAll(() => {
    request = supertest(app);
  });

  beforeEach(async () => {
    nock.cleanAll();
    await db.delete(notes);
    await db.delete(users);
  });

  it("should return 401 when not authenticated", async () => {
    await request.get("/api/members").expect(401);
    await request.patch("/api/members/auth0%7Clena").send({ role: "admin" }).expect(401);
  });

  it("should make the first user an admin, who can change the role of others", async () => {
    const cookies = await getSession(request);
    await db.insert(users).values(lena);

    const list = await request.get("/api/members").set("Cookie", cookies).expect(200);
    expect(list.body.permissions).toEqual(["read:members", "update:members"]);
    expect(list.body.members).toHaveLength(2);

    const response = await request
      .patch("/api/members/auth0%7Clena")
      .set("Cookie", cookies)
      .send({ role: "editor" })
      .expect(200);
    expect(response.body.member).toEqual({ ...lena, picture: null, role: "editor" });
  });

  it("should let a viewer read the members, but not change them", async () => {
    await db.insert(users).values({ ...lena, role: "admin" });
    const cookies = await getSession(request);

    const list = await request.get("/api/members").set("Cookie", cookies).expect(200);
    expect(list.body.permissions).toEqual(["read:members"]);

    await request
      .patch("/api/members/auth0%7Clena")
      .set("Cookie", cookies)
      .send({ role: "viewer" })
      .expect(403);
    const [member] = await db.select().from(users).where(eq(users.id, lena.id));
    expect(member.role).toBe("admin");
  });

  it("should reject the own role, an unknown role and an unknown member", async () => {
    const cookies = await getSession(request);
    const list = await request.get("/api/members").set("Cookie", cookies).expect(200);
    const patch = (id: string, role: string) =>
      request.patch(`/api/members/${encodeURIComponent(id)}`).set("Cookie", cookies).send({ role });

    await patch(list.body.members[0].id, "viewer").expect(403);
    await patch(lena.id, "owner").expect(400);
    await patch(lena.id, "editor").expect(404);
  });
});
