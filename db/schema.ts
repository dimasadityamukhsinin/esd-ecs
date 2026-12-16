import {
  type AnyPgColumn,
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  real,
  serial,
  text,
  timestamp,
  unique,
} from "drizzle-orm/pg-core"

/*
 * Student data. Content (moduls, questions, majors) lives in Sanity; rows here
 * point at Sanity documents by `_id` (modulId, majorId). The SQL that creates
 * these tables is db/migrations — keep both in sync.
 */

// -- Better Auth core tables (+ our profile fields on user) ----------------

export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").default(false).notNull(),
  image: text("image"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
  username: text("username").notNull().unique(),
  nim: text("nim").notNull(),
  majorId: text("major_id").notNull(),
  role: text("role", { enum: ["student", "lecturer"] })
    .default("student")
    .notNull(),
})

export const session = pgTable(
  "session",
  {
    id: text("id").primaryKey(),
    expiresAt: timestamp("expires_at").notNull(),
    token: text("token").notNull().unique(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .$onUpdate(() => new Date())
      .notNull(),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
  },
  (table) => [index("session_user_id_idx").on(table.userId)],
)

export const account = pgTable(
  "account",
  {
    id: text("id").primaryKey(),
    accountId: text("account_id").notNull(),
    providerId: text("provider_id").notNull(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    idToken: text("id_token"),
    accessTokenExpiresAt: timestamp("access_token_expires_at"),
    refreshTokenExpiresAt: timestamp("refresh_token_expires_at"),
    scope: text("scope"),
    password: text("password"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [index("account_user_id_idx").on(table.userId)],
)

export const verification = pgTable(
  "verification",
  {
    id: text("id").primaryKey(),
    identifier: text("identifier").notNull(),
    value: text("value").notNull(),
    expiresAt: timestamp("expires_at").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [index("verification_identifier_idx").on(table.identifier)],
)

// -- Learning ----------------------------------------------------------------

/** One graded answer per question (`questionKey` = the block `_key` in Sanity). */
export const submission = pgTable(
  "submission",
  {
    id: serial("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    modulId: text("modul_id").notNull(),
    questionKey: text("question_key").notNull(),
    answers: jsonb("answers").$type<string[]>().notNull(),
    correct: jsonb("correct").$type<boolean[]>().notNull(),
    score: real("score").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [unique().on(table.userId, table.modulId, table.questionKey)],
)

/** "Mark as complete": the modul is closed for this student. */
export const modulCompletion = pgTable(
  "modul_completion",
  {
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    modulId: text("modul_id").notNull(),
    finishedAt: timestamp("finished_at").defaultNow().notNull(),
  },
  (table) => [primaryKey({ columns: [table.userId, table.modulId] })],
)

/** Results from the Strapi site, kept as they were (not re-graded). */
export const legacyResult = pgTable("legacy_result", {
  id: serial("id").primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  modulId: text("modul_id").notNull(),
  totalScore: real("total_score"),
  finished: boolean("finished").notNull(),
  answers: jsonb("answers").notNull(),
  submittedAt: timestamp("submitted_at").notNull(),
})

// -- Conversations -----------------------------------------------------------

export const comment = pgTable(
  "comment",
  {
    id: serial("id").primaryKey(),
    modulId: text("modul_id").notNull(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    parentId: integer("parent_id").references((): AnyPgColumn => comment.id, {
      onDelete: "cascade",
    }),
    content: text("content").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [index("comment_modul_id_idx").on(table.modulId)],
)

export const commentLike = pgTable(
  "comment_like",
  {
    commentId: integer("comment_id")
      .notNull()
      .references(() => comment.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
  },
  (table) => [primaryKey({ columns: [table.commentId, table.userId] })],
)

// -- Notifications -----------------------------------------------------------

export const notification = pgTable("notification", {
  id: serial("id").primaryKey(),
  content: text("content").notNull(),
  toAll: boolean("to_all").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
})

export const notificationRecipient = pgTable(
  "notification_recipient",
  {
    notificationId: integer("notification_id")
      .notNull()
      .references(() => notification.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
  },
  (table) => [primaryKey({ columns: [table.notificationId, table.userId] })],
)

export const notificationRead = pgTable(
  "notification_read",
  {
    notificationId: integer("notification_id")
      .notNull()
      .references(() => notification.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
  },
  (table) => [primaryKey({ columns: [table.notificationId, table.userId] })],
)
