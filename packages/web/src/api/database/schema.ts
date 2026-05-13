import { sqliteTable, text, integer, real } from "drizzle-orm/sqlite-core";

export const platforms = sqliteTable("platforms", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull().unique(),
  handle: text("handle").notNull().default(""),
  color: text("color").notNull().default("#000000"),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const metricsEntries = sqliteTable("metrics_entries", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  platformId: integer("platform_id").notNull(),
  date: text("date").notNull(), // YYYY-MM-DD
  followers: integer("followers").default(0),
  likes: integer("likes").default(0),
  comments: integer("comments").default(0),
  shares: integer("shares").default(0),
  reach: integer("reach").default(0),
  impressions: integer("impressions").default(0),
  profileViews: integer("profile_views").default(0),
  ctr: real("ctr").default(0),
  engagementRate: real("engagement_rate").default(0),
  storyViews: integer("story_views").default(0),
  videoViews: integer("video_views").default(0),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const posts = sqliteTable("posts", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  content: text("content").notNull(),
  imageUrl: text("image_url").default(""),
  platforms: text("platforms").notNull().default("[]"), // JSON array of platform names
  status: text("status").notNull().default("draft"), // draft | scheduled | published
  scheduledAt: text("scheduled_at").default(""),
  publishedAt: text("published_at").default(""),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
});
