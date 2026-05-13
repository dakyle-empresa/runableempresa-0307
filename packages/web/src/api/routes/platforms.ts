import { Hono } from "hono";
import { db } from "../database";
import * as schema from "../database/schema";
import { eq } from "drizzle-orm";

export const platforms = new Hono()
  .get("/", async (c) => {
    const rows = await db.select().from(schema.platforms).orderBy(schema.platforms.name);
    return c.json({ platforms: rows }, 200);
  })
  .post("/", async (c) => {
    const body = await c.req.json();
    const [row] = await db.insert(schema.platforms).values(body).returning();
    return c.json({ platform: row }, 201);
  })
  .put("/:id", async (c) => {
    const id = parseInt(c.req.param("id"));
    const body = await c.req.json();
    const [row] = await db.update(schema.platforms).set(body).where(eq(schema.platforms.id, id)).returning();
    return c.json({ platform: row }, 200);
  })
  .delete("/:id", async (c) => {
    const id = parseInt(c.req.param("id"));
    await db.delete(schema.platforms).where(eq(schema.platforms.id, id));
    return c.json({ success: true }, 200);
  });
