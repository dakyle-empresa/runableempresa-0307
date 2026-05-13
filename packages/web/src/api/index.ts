import { Hono } from "hono";
import { cors } from "hono/cors";
import { platforms } from "./routes/platforms";
import { metrics } from "./routes/metrics";
import { posts } from "./routes/posts";
import { db } from "./database";
import * as schema from "./database/schema";

const PLATFORM_DEFAULTS = [
  { name: "Instagram", handle: "@yourhandle", color: "#E1306C" },
  { name: "Twitter/X", handle: "@yourhandle", color: "#1DA1F2" },
  { name: "Facebook", handle: "Your Page", color: "#1877F2" },
  { name: "LinkedIn", handle: "Your Profile", color: "#0A66C2" },
  { name: "TikTok", handle: "@yourhandle", color: "#010101" },
  { name: "YouTube", handle: "Your Channel", color: "#FF0000" },
  { name: "Pinterest", handle: "@yourhandle", color: "#E60023" },
];

async function seedDefaults() {
  const existing = await db.select().from(schema.platforms);
  if (existing.length === 0) {
    for (const p of PLATFORM_DEFAULTS) {
      await db.insert(schema.platforms).values(p);
    }
    // seed some demo metrics
    const inserted = await db.select().from(schema.platforms);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const fmt = (d: Date) => d.toISOString().split("T")[0];

    const demoData: Record<string, { followers: number; likes: number; comments: number; shares: number; reach: number; impressions: number; profileViews: number; ctr: number; engagementRate: number; storyViews: number; videoViews: number }> = {
      "Instagram": { followers: 14820, likes: 3240, comments: 412, shares: 198, reach: 52000, impressions: 87000, profileViews: 1230, ctr: 3.2, engagementRate: 4.8, storyViews: 6700, videoViews: 18000 },
      "Twitter/X": { followers: 8340, likes: 1820, comments: 310, shares: 640, reach: 31000, impressions: 65000, profileViews: 890, ctr: 2.1, engagementRate: 3.2, storyViews: 0, videoViews: 4200 },
      "Facebook": { followers: 22100, likes: 1540, comments: 230, shares: 320, reach: 41000, impressions: 73000, profileViews: 540, ctr: 1.8, engagementRate: 2.1, storyViews: 2100, videoViews: 7800 },
      "LinkedIn": { followers: 5620, likes: 920, comments: 180, shares: 260, reach: 18000, impressions: 32000, profileViews: 1100, ctr: 4.2, engagementRate: 5.1, storyViews: 0, videoViews: 2100 },
      "TikTok": { followers: 31400, likes: 18200, comments: 2100, shares: 4300, reach: 210000, impressions: 380000, profileViews: 8700, ctr: 5.8, engagementRate: 8.9, storyViews: 0, videoViews: 95000 },
      "YouTube": { followers: 9870, likes: 4320, comments: 780, shares: 1200, reach: 87000, impressions: 142000, profileViews: 3200, ctr: 6.1, engagementRate: 6.4, storyViews: 0, videoViews: 72000 },
      "Pinterest": { followers: 3210, likes: 2100, comments: 90, shares: 1800, reach: 24000, impressions: 48000, profileViews: 420, ctr: 3.9, engagementRate: 3.5, storyViews: 0, videoViews: 0 },
    };

    const prevData: Record<string, { followers: number; likes: number; comments: number; shares: number; reach: number; impressions: number; profileViews: number; ctr: number; engagementRate: number; storyViews: number; videoViews: number }> = {
      "Instagram": { followers: 14210, likes: 2980, comments: 380, shares: 170, reach: 48000, impressions: 82000, profileViews: 1100, ctr: 2.9, engagementRate: 4.4, storyViews: 6100, videoViews: 16500 },
      "Twitter/X": { followers: 8100, likes: 1700, comments: 290, shares: 590, reach: 28000, impressions: 60000, profileViews: 820, ctr: 1.9, engagementRate: 2.9, storyViews: 0, videoViews: 3900 },
      "Facebook": { followers: 21800, likes: 1490, comments: 210, shares: 290, reach: 39000, impressions: 70000, profileViews: 500, ctr: 1.6, engagementRate: 1.9, storyViews: 1900, videoViews: 7200 },
      "LinkedIn": { followers: 5480, likes: 840, comments: 160, shares: 230, reach: 16500, impressions: 29000, profileViews: 980, ctr: 3.8, engagementRate: 4.7, storyViews: 0, videoViews: 1900 },
      "TikTok": { followers: 28900, likes: 16400, comments: 1900, shares: 3900, reach: 195000, impressions: 350000, profileViews: 7900, ctr: 5.2, engagementRate: 8.1, storyViews: 0, videoViews: 86000 },
      "YouTube": { followers: 9400, likes: 4000, comments: 710, shares: 1050, reach: 80000, impressions: 130000, profileViews: 2900, ctr: 5.7, engagementRate: 5.9, storyViews: 0, videoViews: 65000 },
      "Pinterest": { followers: 3050, likes: 1950, comments: 80, shares: 1600, reach: 22000, impressions: 44000, profileViews: 380, ctr: 3.5, engagementRate: 3.1, storyViews: 0, videoViews: 0 },
    };

    for (const p of inserted) {
      const d = demoData[p.name];
      const pv = prevData[p.name];
      if (d) {
        await db.insert(schema.metricsEntries).values({ platformId: p.id, date: fmt(today), ...d });
      }
      if (pv) {
        await db.insert(schema.metricsEntries).values({ platformId: p.id, date: fmt(yesterday), ...pv });
      }
    }
  }
}

seedDefaults().catch(console.error);

const app = new Hono()
  .basePath("api")
  .use(cors({ origin: "*" }))
  .get("/health", (c) => c.json({ status: "ok" }, 200))
  .route("/platforms", platforms)
  .route("/metrics", metrics)
  .route("/posts", posts);

export type AppType = typeof app;
export default app;
