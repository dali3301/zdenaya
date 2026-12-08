CREATE TABLE "special_days" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"title" text NOT NULL,
	"month" smallint NOT NULL,
	"day" smallint NOT NULL,
	"start_year" smallint,
	"kind" text NOT NULL,
	"person" text,
	"is_yearly" boolean DEFAULT true NOT NULL,
	"is_relationship_start" boolean DEFAULT false NOT NULL,
	"created_by" smallint,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "special_days_month_check" CHECK ("special_days"."month" between 1 and 12),
	CONSTRAINT "special_days_day_check" CHECK ("special_days"."day" between 1 and 31),
	CONSTRAINT "special_days_kind_check" CHECK ("special_days"."kind" in ('anniversary', 'birthday', 'special')),
	CONSTRAINT "special_days_year_check" CHECK ("special_days"."is_yearly" or "special_days"."start_year" is not null)
);
--> statement-breakpoint
CREATE UNIQUE INDEX "special_days_start_idx" ON "special_days" USING btree ("is_relationship_start") WHERE "special_days"."is_relationship_start";