import { asc, eq } from "drizzle-orm";
import { Router } from "express";
import { db } from "../db/client";
import { ROLES, users, type Role } from "../db/schema";
import { ensureUserRecord, requireSessionUser } from "../users";

const membersRouter = Router();

const memberColumns = {
  id: users.id,
  name: users.name,
  email: users.email,
  picture: users.picture,
  role: users.role,
};

const isRole = (value: unknown): value is Role => ROLES.includes(value as Role);

membersRouter.use(requireSessionUser);

membersRouter.get("/", async (req, res, next) => {
  try {
    const user = await ensureUserRecord(req.session.user!);
    const members = await db.select(memberColumns).from(users).orderBy(asc(users.name), asc(users.id));

    res.json({
      members,
      permissions: user.role === "admin" ? ["read:members", "update:members"] : ["read:members"],
    });
  } catch (err) {
    next(err);
  }
});

membersRouter.patch("/:id", async (req, res, next) => {
  try {
    // The role is read on every request, so losing the admin role works at once.
    const user = await ensureUserRecord(req.session.user!);
    if (user.role !== "admin") {
      return res.status(403).json({ error: "Only an admin can change roles." });
    }
    if (req.params.id === user.id) {
      return res.status(403).json({ error: "You cannot change your own role." });
    }

    const role = req.body?.role;
    if (!isRole(role)) {
      return res.status(400).json({ error: `role must be one of: ${ROLES.join(", ")}` });
    }

    const [member] = await db
      .update(users)
      .set({ role })
      .where(eq(users.id, req.params.id))
      .returning(memberColumns);
    if (!member) {
      return res.status(404).json({ error: "This member no longer exists." });
    }

    res.json({ member });
  } catch (err) {
    next(err);
  }
});

export { membersRouter };
