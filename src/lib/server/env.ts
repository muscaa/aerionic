import { z } from "zod";

/**
 * The server's secrets and settings, read when the server runs; the public ones are in `@shared/env`. Next.js never
 * puts these in the browser's code, so importing this from client code fails on the missing values instead of leaking
 * them.
 */

/** An empty `KEY=` in .env counts as not set, so the default applies. */
const orDefault = <T extends z.ZodType>(schema: T) => z.preprocess((value) => (value === "" ? undefined : value), schema);

const schema = z.object({
    DATABASE_URL: z.url(),
    BETTER_AUTH_SECRET: z.string().min(32),
    /** without it, emails are printed to the server's console instead of sent */
    RESEND_API_KEY: orDefault(z.string().optional()),
    /** who emails come from; its domain must be verified in Resend */
    MAIL_SENDER_ADDRESS: z.email(),
    /** where the contact and discovery forms' messages go, and replies to their confirmations; without it, they're printed to the server's console */
    CONTACT_INBOX_ADDRESS: orDefault(z.email().optional()),
    /** Turnstile's secret, which checks the captcha's tokens; set together with NEXT_PUBLIC_TURNSTILE_SITE_KEY */
    TURNSTILE_SECRET_KEY: orDefault(z.string().optional()),
    /** where browsers reach the site server's live view (MediaMTX's WebRTC player): "http://192.168.0.150:8889"; without it, no live view */
    MEDIAMTX_WEBRTC_URL: orDefault(z.url().transform((url) => url.replace(/\/+$/, "")).optional()),
    /**
     * Object storage for incident evidence (snapshots, clips), S3-compatible: Cloudflare R2's endpoint,
     * "https://<account id>.r2.cloudflarestorage.com", a private bucket, and a token that can read and write it. Site
     * agents upload straight to it; without these, incidents still open, with no evidence.
     */
    S3_ENDPOINT: orDefault(z.url().transform((url) => url.replace(/\/+$/, "")).optional()),
    S3_BUCKET: orDefault(z.string().optional()),
    S3_ACCESS_KEY: orDefault(z.string().optional()),
    S3_SECRET_KEY: orDefault(z.string().optional()),
    /** the region requests are signed for: "auto" for R2; a MinIO with a region set wants that one, e.g. "us-east-1" */
    S3_REGION: orDefault(z.string().default("auto")),
});

/**
 * `next build` loads server modules to see what each route is, without the server's env, so it isn't checked while
 * building. Nothing reads these then.
 */
export const isBuilding = process.env.NEXT_PHASE === "phase-production-build";

function parse(): z.infer<typeof schema> {
    if (isBuilding) {
        return {} as z.infer<typeof schema>;
    }

    const parsed = schema.safeParse(process.env);
    if (!parsed.success) {
        console.error("Invalid environment variables:", z.flattenError(parsed.error).fieldErrors);
        throw new Error("Invalid environment variables");
    }
    return parsed.data;
}

export const envServer = parse();
