import { z } from "zod";

const schema = z.object({
    /** where the site is served from; auth links in emails and Better Auth's base url follow it */
    NEXT_PUBLIC_URL: z.url().transform((url) => url.replace(/\/+$/, "")),
    /** Cloudflare Turnstile's site key, for the captcha on forms; without it, there's none */
    NEXT_PUBLIC_TURNSTILE_SITE_KEY: z.preprocess((value) => (value === "" ? undefined : value), z.string().optional()),
});

/**
 * The env vars the browser may see, for server and client code alike. Next.js writes `NEXT_PUBLIC_*` values into the
 * code when it builds, but only where they're read by their full name, so each one is listed here instead of parsing
 * `process.env` as a whole (which is empty in the browser). They're fixed at build time: `next build` needs them.
 */
export const envPublic = schema.parse({
    NEXT_PUBLIC_URL: process.env.NEXT_PUBLIC_URL,
    NEXT_PUBLIC_TURNSTILE_SITE_KEY: process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY,
});

export type EnvPublic = z.infer<typeof schema>;
