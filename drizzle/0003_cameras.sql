CREATE TABLE "camera" (
	"id" uuid PRIMARY KEY NOT NULL,
	"site_id" uuid NOT NULL,
	"number" integer NOT NULL,
	"zone" text NOT NULL,
	"model" text,
	"stream_url" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "camera_site_id_number_unique" UNIQUE("site_id","number")
);
--> statement-breakpoint
ALTER TABLE "camera" ADD CONSTRAINT "camera_site_id_site_id_fk" FOREIGN KEY ("site_id") REFERENCES "public"."site"("id") ON DELETE cascade ON UPDATE no action;