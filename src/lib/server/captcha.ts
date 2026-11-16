/**
 * Checking a Turnstile token on the server, for forms outside Better Auth (its own endpoints have its captcha plugin),
 * like the contact and discovery server actions. Without `TURNSTILE_SECRET_KEY` there's no captcha, and every request
 * passes.
 */
import { headers } from "next/headers";
import { envServer } from "@server/env";
import { CAPTCHA_FIELD } from "@shared/captcha";

const siteVerify = "https://challenges.cloudflare.com/turnstile/v0/siteverify";

/** The visitor's address, which Cloudflare checks the token against: Cloudflare's own header first, then the proxy's. */
async function visitorIp() {
    const list = await headers();
    return list.get("cf-connecting-ip") ?? list.get("x-forwarded-for")?.split(",")[0].trim() ?? undefined;
}

/** Whether Cloudflare says the token is a real visitor's, and unused. Each token passes once. */
export async function verifyCaptcha(token: string | null | undefined) {
    const secret = envServer.TURNSTILE_SECRET_KEY;
    if (!secret) return true;
    if (!token) return false;

    try {
        const response = await fetch(siteVerify, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ secret, response: token, remoteip: await visitorIp() }),
            signal: AbortSignal.timeout(10_000),
        });
        const result = await response.json() as { success: boolean };
        return result.success === true;
    } catch (error) {
        // Cloudflare unreachable: fail closed, the visitor can try again
        console.error("Turnstile couldn't check a token:", error);
        return false;
    }
}

/** {@link verifyCaptcha} for a server action's form data: the widget puts its token in a hidden field of the form. */
export async function verifyFormCaptcha(formData: FormData) {
    const token = formData.get(CAPTCHA_FIELD);
    return verifyCaptcha(typeof token === "string" ? token : undefined);
}
