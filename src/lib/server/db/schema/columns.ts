/** Columns most tables will have, the same way everywhere. Functions, so each table gets its own. */
import { timestamp, uuid } from "drizzle-orm/pg-core";
import { v7 as uuidv7 } from "uuid";

/** A UUID v7 primary key: ordered by time, so new rows go at the end of the index instead of anywhere in it. */
export const id = () => uuid("id").primaryKey().$defaultFn(() => uuidv7());

/**
 * A moment in time, stored with its time zone (as UTC), so it's the same moment whatever the database's or the
 * server's zone. The generated auth tables keep plain timestamps, which is fine while the database runs in UTC.
 */
export const instant = (name: string) => timestamp(name, { withTimezone: true });

/** When the row was created, and last changed. */
export const timestamps = () => ({
    createdAt: instant("created_at").defaultNow().notNull(),
    updatedAt: instant("updated_at").defaultNow().$onUpdate(() => new Date()).notNull(),
});
