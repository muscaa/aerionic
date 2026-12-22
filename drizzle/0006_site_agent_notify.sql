-- Tells site agents their site's setup changed: a NOTIFY on channel "site_agent" with the site's id, which the app
-- (`@server/agents/notify`) passes on to the agent's open event stream, so it fetches its config again. Fired by the
-- database itself, so no code path that changes a camera or a site can forget to.
CREATE OR REPLACE FUNCTION notify_site_agent() RETURNS trigger AS $$
BEGIN
    IF TG_TABLE_NAME = 'site' THEN
        PERFORM pg_notify('site_agent', NEW.id::text);
    ELSIF TG_OP = 'DELETE' THEN
        PERFORM pg_notify('site_agent', OLD.site_id::text);
    ELSE
        PERFORM pg_notify('site_agent', NEW.site_id::text);
    END IF;
    RETURN NULL;
END
$$ LANGUAGE plpgsql;
--> statement-breakpoint
-- cameras added, edited or removed
CREATE TRIGGER camera_notify_site_agent
    AFTER INSERT OR UPDATE OR DELETE ON camera
    FOR EACH ROW EXECUTE FUNCTION notify_site_agent();
--> statement-breakpoint
-- the settings agents use: how much before and after an alert a clip covers
CREATE TRIGGER site_notify_site_agent
    AFTER UPDATE OF pre_event_seconds, post_event_seconds ON site
    FOR EACH ROW EXECUTE FUNCTION notify_site_agent();
--> statement-breakpoint
-- a site server disconnected (its key revoked): its open stream is closed
CREATE TRIGGER site_agent_notify_site_agent
    AFTER DELETE ON site_agent
    FOR EACH ROW EXECUTE FUNCTION notify_site_agent();
