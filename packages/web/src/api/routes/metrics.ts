import { Hono } from "hono";
import { db } from "../database";
import * as schema from "../database/schema";
import { eq, desc, and } from "drizzle-orm";

export const metrics = new Hono()
  .get("/", async (c) => {
    const platformId = c.req.query("platformId");
    let rows;
    if (platformId) {
      rows = await db
        .select()
        .from(schema.metricsEntries)
        .where(eq(schema.metricsEntries.platformId, parseInt(platformId)))
        .orderBy(desc(schema.metricsEntries.date));
    } else {
      rows = await db
        .select()
        .from(schema.metricsEntries)
        .orderBy(desc(schema.metricsEntries.date));
    }
    return c.json({ metrics: rows }, 200);
  })
  .post("/", async (c) => {
    const body = await c.req.json();
    const [row] = await db.insert(schema.metricsEntries).values(body).returning();
    return c.json({ metric: row }, 201);
  })
  .put("/:id", async (c) => {
    const id = parseInt(c.req.param("id"));
    const body = await c.req.json();
    const [row] = await db.update(schema.metricsEntries).set(body).where(eq(schema.metricsEntries.id, id)).returning();
    return c.json({ metric: row }, 200);
  })
  .delete("/:id", async (c) => {
    const id = parseInt(c.req.param("id"));
    await db.delete(schema.metricsEntries).where(eq(schema.metricsEntries.id, id));
    return c.json({ success: true }, 200);
  })
  .get("/summary", async (c) => {
    const allMetrics = await db
      .select()
      .from(schema.metricsEntries)
      .orderBy(desc(schema.metricsEntries.date));

    // group by platform
    const byPlatform: Record<number, typeof allMetrics> = {};
    for (const m of allMetrics) {
      if (!byPlatform[m.platformId]) byPlatform[m.platformId] = [];
      byPlatform[m.platformId].push(m);
    }

    const summary = Object.entries(byPlatform).map(([pid, entries]) => {
      const latest = entries[0];
      const prev = entries[1];
      return {
        platformId: parseInt(pid),
        latest,
        prev: prev || null,
        followersDelta: prev ? (latest.followers ?? 0) - (prev.followers ?? 0) : 0,
        engagementDelta: prev ? (latest.engagementRate ?? 0) - (prev.engagementRate ?? 0) : 0,
      };
    });

    return c.json({ summary }, 200);
  });
