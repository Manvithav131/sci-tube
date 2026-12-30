import {
  pgTable,
  uuid,
  text,
  timestamp,
  uniqueIndex,
  primaryKey,
  foreignKey,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { integer } from "drizzle-orm/pg-core";
import { pgEnum } from "drizzle-orm/pg-core";
import {
  createInsertSchema,
  createSelectSchema,
  createUpdateSchema,
} from "drizzle-zod";

export const users = pgTable(
  "users",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    clerkId: text("clerk_id").notNull(),
    name: text("name").notNull(),
    imageUrl: text("image_url").notNull(),
    bannerUrl: text("banner_url"),
    bannerKey: text("banner_key"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("clerk_id_idx").on(table.clerkId),
  ],
);

export const categories = pgTable(
  "categories",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: text("name").notNull(),
    description: text("description"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("name_idx").on(table.name),
  ],
);

export const videoVisibility = pgEnum("video_visibility", [
  "private",
  "public",
]);
export const reactionType = pgEnum("reaction_type", [
  "like",
  "dislike",
]);

export const videos = pgTable("videos", {
  id: uuid("id").primaryKey().defaultRandom(),
  title: text("title").notNull(),
  description: text("description"),
  visibility: videoVisibility("visibility").default("private").notNull(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  categoryId: uuid("category_id")
    .references(() => categories.id, { onDelete: "set null" }),

  muxStatus: text("mux_status"),
  muxAssetId: text("mux_asset_id"),
  muxUploadId: text("mux_upload_id"),
  muxPlaybackId: text("mux_playback_id"),
  muxTrackId: text("mux_track_id"),
  muxTrackStatus: text("mux_track_status"),
  thumbnailUrl: text("thumbnail_url"),
  thumbnailKey: text("thumbnail_key"),
  previewUrl: text("preview_url"),
  previewKey: text("preview_key"),
  duration: integer("duration").default(0).notNull(),

  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const comments = pgTable(
  "comments",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    videoId: uuid("video_id")
      .notNull()
      .references(() => videos.id, { onDelete: "cascade" }),
    parentId: uuid("parent_id"),
    value: text("value").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [
    foreignKey({
      columns: [table.parentId],
      foreignColumns: [table.id],
      name: "comments_parent_id_foreign_key",
    }).onDelete("cascade"),
  ],
);

export const videoViews = pgTable(
  "video_views",
  {
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    videoId: uuid("video_id")
      .notNull()
      .references(() => videos.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [
    primaryKey({
      name: "video_views_primary_key",
      columns: [table.userId, table.videoId],
    }),
  ],
);

export const videoReactions = pgTable(
  "video_reactions",
  {
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    videoId: uuid("video_id")
      .notNull()
      .references(() => videos.id, { onDelete: "cascade" }),
    type: reactionType("type").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [
    primaryKey({
      name: "video_reactions_primary_key",
      columns: [table.userId, table.videoId],
    }),
  ],
);

export const commentReactions = pgTable(
  "comment_reactions",
  {
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    commentId: uuid("comment_id")
      .notNull()
      .references(() => comments.id, { onDelete: "cascade" }),
    type: reactionType("type").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [
    primaryKey({
      name: "comment_reactions_primary_key",
      columns: [table.userId, table.commentId],
    }),
  ],
);

export const subscriptions = pgTable(
  "subscriptions",
  {
    viewerId: uuid("viewer_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    creatorId: uuid("creator_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [
    primaryKey({
      name: "subscriptions_primary_key",
      columns: [table.viewerId, table.creatorId],
    }),
  ],
);

export const playlists = pgTable("playlists", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  description: text("description"),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const playlistVideos = pgTable(
  "playlist_videos",
  {
    playlistId: uuid("playlist_id")
      .notNull()
      .references(() => playlists.id, { onDelete: "cascade" }),
    videoId: uuid("video_id")
      .notNull()
      .references(() => videos.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [
    primaryKey({
      name: "playlist_videos_primary_key",
      columns: [table.playlistId, table.videoId],
    }),
  ],
);

export const videoRelations = relations(videos, ({ one, many }) => ({
  user: one(users, {
    fields: [videos.userId],
    references: [users.id],
  }),
  category: one(categories, {
    fields: [videos.categoryId],
    references: [categories.id],
  }),
  views: many(videoViews),
  reactions: many(videoReactions),
  comments: many(comments),
  playlistVideos: many(playlistVideos),
}));


export const videoViewRelations = relations(
  videoViews,
  ({ one }) => ({
    user: one(users, {
      fields: [videoViews.userId],
      references: [users.id],
    }),
    video: one(videos, {
      fields: [videoViews.videoId],
      references: [videos.id],
    }),
  }),
);


export const videoReactionRelations = relations(
  videoReactions,
  ({ one }) => ({
    user: one(users, {
      fields: [videoReactions.userId],
      references: [users.id],
    }),
    video: one(videos, {
      fields: [videoReactions.videoId],
      references: [videos.id],
    }),
  }),
);

export const subscriptionRelations = relations(
  subscriptions,
  ({ one }) => ({
    viewer: one(users, {
      fields: [subscriptions.viewerId],
      references: [users.id],
      relationName: "subscriptions_viewer_id_fk",
    }),
    creator: one(users, {
      fields: [subscriptions.creatorId],
      references: [users.id],
      relationName: "subscriptions_creator_id_fk",
    }),
  }),
);

export const commentRelations = relations(comments, ({ one, many }) => ({
  user: one(users, {
    fields: [comments.userId],
    references: [users.id],
  }),
  video: one(videos, {
    fields: [comments.videoId],
    references: [videos.id],
  }),
  reactions: many(commentReactions),
  parent: one(comments, {
    fields: [comments.parentId],
    references: [comments.id],
    relationName: "comments_parent_id_foreign_key",
  }),
  replies: many(comments, {
    relationName: "comments_parent_id_foreign_key",
  }),
}));

export const commentReactionRelations = relations(
  commentReactions,
  ({ one }) => ({
    user: one(users, {
      fields: [commentReactions.userId],
      references: [users.id],
    }),
    comment: one(comments, {
      fields: [commentReactions.commentId],
      references: [comments.id],
    }),
  }),
);

export const userRelations = relations(users, ({ many }) => ({
  videos: many(videos),
  videoViews: many(videoViews),
  videoReactions: many(videoReactions),
  subscriptions: many(subscriptions, {
    relationName: "subscriptions_viewer_id_fk",
  }),
  subscribers: many(subscriptions, {
    relationName: "subscriptions_creator_id_fk",
  }),
  comments: many(comments),
  playlists: many(playlists),
}));

export const categoryRelations = relations(categories, ({ many }) => ({
  videos: many(videos),
}));

export const playlistVideoRelations = relations(
  playlistVideos,
  ({ one }) => ({
    playlist: one(playlists, {
      fields: [playlistVideos.playlistId],
      references: [playlists.id],
    }),
    video: one(videos, {
      fields: [playlistVideos.videoId],
      references: [videos.id],
    }),
  }),
);

export const playlistRelations = relations(
  playlists,
  ({ one, many }) => ({
    user: one(users, {
      fields: [playlists.userId],
      references: [users.id],
    }),
    playlistVideos: many(playlistVideos),
  }),
);

export const videoInsertSchema = createInsertSchema(videos);

export const videoUpdateSchema = createUpdateSchema(videos);

export const videoSelectSchema = createSelectSchema(videos);

export const videoViewSelectSchema = createSelectSchema(videoViews);

export const videoViewInsertSchema = createInsertSchema(videoViews);

export const videoViewUpdateSchema = createUpdateSchema(videoViews);

export const videoReactionSelectSchema = createSelectSchema(videoReactions);
export const videoReactionInsertSchema = createInsertSchema(videoReactions);
export const videoReactionUpdateSchema = createUpdateSchema(videoReactions);

export const subscriptionSelectSchema = createSelectSchema(subscriptions);

export const subscriptionInsertSchema = createInsertSchema(subscriptions);

export const subscriptionUpdateSchema = createUpdateSchema(subscriptions);

export const commentSelectSchema = createSelectSchema(comments);

export const commentInsertSchema = createInsertSchema(comments);

export const commentUpdateSchema = createUpdateSchema(comments);

export const commentReactionSelectSchema =
  createSelectSchema(commentReactions);

export const commentReactionInsertSchema =
  createInsertSchema(commentReactions);

export const commentReactionUpdateSchema =
  createUpdateSchema(commentReactions);