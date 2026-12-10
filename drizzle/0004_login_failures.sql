CREATE TABLE "login_failures" (
	"id" serial PRIMARY KEY NOT NULL,
	"failed_at" timestamp with time zone DEFAULT now() NOT NULL
);
