import { Hono } from "hono";
import { db } from "../database";
import * as schema from "../database/schema";
import { eq, desc } from "drizzle-orm";

export const posts = new Hono()
  .get("/", async (c) => {
    const rows = await db.select().from(schema.posts).orderBy(desc(schema.posts.createdAt));
    return c.json({ posts: rows }, 200);
  })
  .post("/", async (c) => {
    const body = await c.req.json();
    const [row] = await db.insert(schema.posts).values({
      ...body,
      platforms: JSON.stringify(body.platforms || []),
    }).returning();
    return c.json({ post: row }, 201);
  })
  .put("/:id", async (c) => {
    const id = parseInt(c.req.param("id"));
    const body = await c.req.json();
    const updateData: any = { ...body };
    if (body.platforms) updateData.platforms = JSON.stringify(body.platforms);
    const [row] = await db.update(schema.posts).set(updateData).where(eq(schema.posts.id, id)).returning();
    return c.json({ post: row }, 200);
  })
  .delete("/:id", async (c) => {
    const id = parseInt(c.req.param("id"));
    await db.delete(schema.posts).where(eq(schema.posts.id, id));
    return c.json({ success: true }, 200);
  });
