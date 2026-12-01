/** The hidden form field the Turnstile widget puts its token in; server actions read it from their form data. */
export const CAPTCHA_FIELD = "cf-turnstile-response";

/** The header Better Auth's captcha plugin reads the token from, for the auth client's calls. */
export function captchaHeaders(token: string | undefined) {
    return token ? { "x-captcha-response": token } : undefined;
}
