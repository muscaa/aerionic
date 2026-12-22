CREATE TABLE "incident" (
	"id" uuid PRIMARY KEY NOT NULL,
	"number" integer GENERATED ALWAYS AS IDENTITY (sequence name "incident_number_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"site_id" uuid NOT NULL,
	"camera_id" uuid,
	"camera_label" text NOT NULL,
	"zone" text NOT NULL,
	"type" text NOT NULL,
	"source" text DEFAULT 'manual' NOT NULL,
	"external_id" text,
	"snapshot_ref" text,
	"test" boolean DEFAULT false NOT NULL,
	"description" text NOT NULL,
	"reported_by" text NOT NULL,
	"assigned_to" text NOT NULL,
	"classification" text,
	"classified_at" timestamp with time zone,
	"drone_unit" text NOT NULL,
	"drone_requested_at" timestamp with time zone,
	"requests" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"opened_at" timestamp with time zone NOT NULL,
	"resolved_at" timestamp with time zone,
	"outcome" text,
	"police_ref" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "incident_number_unique" UNIQUE("number"),
	CONSTRAINT "incident_external_id_unique" UNIQUE("external_id")
);
--> statement-breakpoint
CREATE TABLE "incident_event" (
	"id" uuid PRIMARY KEY NOT NULL,
	"incident_id" uuid NOT NULL,
	"kind" text NOT NULL,
	"at" timestamp with time zone NOT NULL,
	"title" text NOT NULL,
	"detail" text NOT NULL
);
--> statement-breakpoint
ALTER TABLE "incident" ADD CONSTRAINT "incident_site_id_site_id_fk" FOREIGN KEY ("site_id") REFERENCES "public"."site"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "incident" ADD CONSTRAINT "incident_camera_id_camera_id_fk" FOREIGN KEY ("camera_id") REFERENCES "public"."camera"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "incident_event" ADD CONSTRAINT "incident_event_incident_id_incident_id_fk" FOREIGN KEY ("incident_id") REFERENCES "public"."incident"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "incident_site_id_idx" ON "incident" USING btree ("site_id");--> statement-breakpoint
CREATE INDEX "incident_resolved_at_idx" ON "incident" USING btree ("resolved_at");--> statement-breakpoint
CREATE INDEX "incident_event_incident_id_idx" ON "incident_event" USING btree ("incident_id");