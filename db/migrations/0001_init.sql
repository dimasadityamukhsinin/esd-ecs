-- Mirrors db/schema.ts. Apply with: node --env-file=.env.local scripts/db-migrate.mjs

CREATE TABLE "user" (
  "id" text PRIMARY KEY,
  "name" text NOT NULL,
  "email" text NOT NULL UNIQUE,
  "email_verified" boolean NOT NULL DEFAULT false,
  "image" text,
  "created_at" timestamp NOT NULL DEFAULT now(),
  "updated_at" timestamp NOT NULL DEFAULT now(),
  "username" text NOT NULL UNIQUE,
  "nim" text NOT NULL,
  "major_id" text NOT NULL,
  "role" text NOT NULL DEFAULT 'student' CHECK ("role" IN ('student', 'lecturer'))
);

CREATE TABLE "session" (
  "id" text PRIMARY KEY,
  "expires_at" timestamp NOT NULL,
  "token" text NOT NULL UNIQUE,
  "created_at" timestamp NOT NULL DEFAULT now(),
  "updated_at" timestamp NOT NULL,
  "ip_address" text,
  "user_agent" text,
  "user_id" text NOT NULL REFERENCES "user"("id") ON DELETE CASCADE
);
CREATE INDEX "session_user_id_idx" ON "session" ("user_id");

CREATE TABLE "account" (
  "id" text PRIMARY KEY,
  "account_id" text NOT NULL,
  "provider_id" text NOT NULL,
  "user_id" text NOT NULL REFERENCES "user"("id") ON DELETE CASCADE,
  "access_token" text,
  "refresh_token" text,
  "id_token" text,
  "access_token_expires_at" timestamp,
  "refresh_token_expires_at" timestamp,
  "scope" text,
  "password" text,
  "created_at" timestamp NOT NULL DEFAULT now(),
  "updated_at" timestamp NOT NULL
);
CREATE INDEX "account_user_id_idx" ON "account" ("user_id");

CREATE TABLE "verification" (
  "id" text PRIMARY KEY,
  "identifier" text NOT NULL,
  "value" text NOT NULL,
  "expires_at" timestamp NOT NULL,
  "created_at" timestamp NOT NULL DEFAULT now(),
  "updated_at" timestamp NOT NULL DEFAULT now()
);
CREATE INDEX "verification_identifier_idx" ON "verification" ("identifier");

CREATE TABLE "submission" (
  "id" serial PRIMARY KEY,
  "user_id" text NOT NULL REFERENCES "user"("id") ON DELETE CASCADE,
  "modul_id" text NOT NULL,
  "question_key" text NOT NULL,
  "answers" jsonb NOT NULL,
  "correct" jsonb NOT NULL,
  "score" real NOT NULL,
  "created_at" timestamp NOT NULL DEFAULT now(),
  UNIQUE ("user_id", "modul_id", "question_key")
);

CREATE TABLE "modul_completion" (
  "user_id" text NOT NULL REFERENCES "user"("id") ON DELETE CASCADE,
  "modul_id" text NOT NULL,
  "finished_at" timestamp NOT NULL DEFAULT now(),
  PRIMARY KEY ("user_id", "modul_id")
);

CREATE TABLE "legacy_result" (
  "id" serial PRIMARY KEY,
  "user_id" text NOT NULL REFERENCES "user"("id") ON DELETE CASCADE,
  "modul_id" text NOT NULL,
  "total_score" real,
  "finished" boolean NOT NULL,
  "answers" jsonb NOT NULL,
  "submitted_at" timestamp NOT NULL
);

CREATE TABLE "comment" (
  "id" serial PRIMARY KEY,
  "modul_id" text NOT NULL,
  "user_id" text NOT NULL REFERENCES "user"("id") ON DELETE CASCADE,
  "parent_id" integer REFERENCES "comment"("id") ON DELETE CASCADE,
  "content" text NOT NULL,
  "created_at" timestamp NOT NULL DEFAULT now()
);
CREATE INDEX "comment_modul_id_idx" ON "comment" ("modul_id");

CREATE TABLE "comment_like" (
  "comment_id" integer NOT NULL REFERENCES "comment"("id") ON DELETE CASCADE,
  "user_id" text NOT NULL REFERENCES "user"("id") ON DELETE CASCADE,
  PRIMARY KEY ("comment_id", "user_id")
);

CREATE TABLE "notification" (
  "id" serial PRIMARY KEY,
  "content" text NOT NULL,
  "to_all" boolean NOT NULL DEFAULT false,
  "created_at" timestamp NOT NULL DEFAULT now()
);

CREATE TABLE "notification_recipient" (
  "notification_id" integer NOT NULL REFERENCES "notification"("id") ON DELETE CASCADE,
  "user_id" text NOT NULL REFERENCES "user"("id") ON DELETE CASCADE,
  PRIMARY KEY ("notification_id", "user_id")
);

CREATE TABLE "notification_read" (
  "notification_id" integer NOT NULL REFERENCES "notification"("id") ON DELETE CASCADE,
  "user_id" text NOT NULL REFERENCES "user"("id") ON DELETE CASCADE,
  PRIMARY KEY ("notification_id", "user_id")
);
