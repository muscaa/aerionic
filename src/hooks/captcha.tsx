"use client";

import { useCallback, useRef } from "react";
import { Turnstile } from "@marsidev/react-turnstile";
import type { TurnstileInstance } from "@marsidev/react-turnstile";
import { CAPTCHA_FIELD } from "@shared/captcha";
import { envPublic } from "@shared/env";

/**
 * Cloudflare Turnstile for a form: `widget` goes in the form, where it only shows when Cloudflare wants a check.
 * Every token works once, so a new one is made after each submit:
 * - auth client calls: `withToken` runs the submit with a fresh token, sent with `captchaHeaders(token)`;
 * - server actions: the widget's hidden field carries the token in the form data (`verifyFormCaptcha` on the server),
 *   and `reset` gets a new one once the action is done.
 *
 * Without `NEXT_PUBLIC_TURNSTILE_SITE_KEY` there's no captcha: no widget, and the token is undefined.
 */
export function useCaptcha() {
    const ref = useRef<TurnstileInstance>(null);
    const siteKey = envPublic.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

    const widget = siteKey && (
        <Turnstile
            ref={ref}
            siteKey={siteKey}
            options={{ appearance: "interaction-only", size: "flexible", theme: "dark", language: "en", responseFieldName: CAPTCHA_FIELD }}
        />
    );

    const withToken = async <T,>(submit: (token: string | undefined) => Promise<T>) => {
        if (!siteKey) return await submit(undefined);

        const token = await ref.current?.getResponsePromise();
        try {
            return await submit(token);
        } finally {
            ref.current?.reset();
        }
    };

    // stable, so effects can depend on it
    const reset = useCallback(() => ref.current?.reset(), []);

    return { widget, withToken, reset };
}
