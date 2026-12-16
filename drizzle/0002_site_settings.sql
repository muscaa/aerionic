ALTER TABLE "site" ADD COLUMN "coverage" text DEFAULT 'incident' NOT NULL;--> statement-breakpoint
ALTER TABLE "site" ADD COLUMN "pre_event_seconds" integer DEFAULT 10 NOT NULL;--> statement-breakpoint
ALTER TABLE "site" ADD COLUMN "post_event_seconds" integer DEFAULT 10 NOT NULL;--> statement-breakpoint
ALTER TABLE "site" ADD COLUMN "response_mode" text DEFAULT 'test' NOT NULL;--> statement-breakpoint
ALTER TABLE "site" ADD COLUMN "flight_ops_contact" text;--> statement-breakpoint
ALTER TABLE "site" ADD COLUMN "delivery" text DEFAULT 'email-link' NOT NULL;