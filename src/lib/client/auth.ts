import { createAuthClient } from "better-auth/react";
import { adminClient, twoFactorClient } from "better-auth/client/plugins";
import { ac, roles } from "@shared/auth";

/**
 * Sign in, sign up and account changes go through Better Auth's own endpoints (`/api/auth`), not server actions:
 * only those are rate limited and checked against cross-site requests.
 */
export const authClient = createAuthClient({
    plugins: [
        twoFactorClient(),
        adminClient({ ac, roles }),
    ],
});

/** Better Auth error codes, see `BASE_ERROR_CODES` and the plugins' codes. Others get a generic message. */
const errorMessages: Record<string, string> = {
    INVALID_EMAIL_OR_PASSWORD: "That email and password don't match an account.",
    EMAIL_NOT_VERIFIED: "Verify your email first. We've sent you a new link.",
    INVALID_EMAIL: "Enter a valid email address.",
    PASSWORD_TOO_SHORT: "Passwords need 8 to 128 characters.",
    PASSWORD_TOO_LONG: "Passwords need 8 to 128 characters.",
    INVALID_PASSWORD: "That password isn't right.",
    USER_ALREADY_EXISTS: "There's already an account with this email.",
    USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: "There's already an account with this email.",
    // a reset link that expired while its page was open
    INVALID_TOKEN: "This link has expired. Ask for a new one.",
    INVALID_CODE: "That code isn't right.",
    OTP_HAS_EXPIRED: "That code has expired. Ask for a new one.",
    TOO_MANY_ATTEMPTS_REQUEST_NEW_CODE: "Too many attempts. Ask for a new code.",
    INVALID_TWO_FACTOR_COOKIE: "Signing in took too long. Start again.",
    // account settings
    SESSION_EXPIRED: "For your security, sign in again before changing this.",
    SESSION_NOT_FRESH: "For your security, sign in again before changing this.",
    CREDENTIAL_ACCOUNT_NOT_FOUND: "Your account has no password yet. Use \"Forgot password\" on the sign-in page to choose one.",
    EMAIL_CAN_NOT_BE_UPDATED: "That email can't be used.",
    // admin plugin
    BANNED_USER: "This account has been suspended.",
    // captcha plugin: the check failed or didn't come
    VERIFICATION_FAILED: "We couldn't check you're not a bot. Try again.",
    MISSING_RESPONSE: "We couldn't check you're not a bot. Try again.",
};

/** A message for an error from the auth client. */
export function authErrorMessage(error: { code?: string; status?: number }) {
    if (error.status === 429) {
        return "Too many attempts. Wait a minute and try again.";
    }
    return (error.code && errorMessages[error.code]) || "Something went wrong. Try again.";
}
