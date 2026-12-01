"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ArrowRightIcon } from "lucide-react";

import { authClient, authErrorMessage } from "@client/auth";
import { captchaHeaders } from "@shared/captcha";
import { useCaptcha } from "@/hooks/captcha";
import { TextLink } from "@/components/typography";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { PasswordField, TextField } from "@/components/sections/shared";
import { AuthNotice } from "./auth-notice";
import { AuthPanel } from "./auth-panel";

/** What the login page says when a link brought someone back to it: `?status=`. */
const STATUS_MESSAGES: Record<string, string> = {
    verified: "Your email is confirmed. Sign in to continue.",
    "password-set": "Your password is saved. Sign in with it.",
};

export interface LoginFormProps {
    /** A path of this site to go on to once signed in. */
    redirect: string;
    status?: string;
}

/**
 * Email and password, then an emailed code for accounts with two-factor sign-in.
 * Goes through the auth client, not a server action: only Better Auth's own
 * endpoints are rate limited.
 */
export function LoginForm({ redirect, status }: LoginFormProps) {
    const router = useRouter();
    const captcha = useCaptcha();
    const [step, setStep] = useState<"password" | "code">("password");
    const [error, setError] = useState<string>();
    const [notice, setNotice] = useState(status && STATUS_MESSAGES[status]);
    const [isPending, startTransition] = useTransition();

    const finish = () => {
        router.replace(redirect);
        router.refresh();
    };

    const signIn = (form: FormData) => startTransition(async () => {
        setError(undefined);
        const email = String(form.get("email") ?? "").trim();

        const { data, error: failed } = await captcha.withToken((token) => authClient.signIn.email({
            email,
            password: String(form.get("password") ?? ""),
            rememberMe: form.get("keep") === "on",
            // where the new confirmation link leads when the email isn't confirmed yet
            callbackURL: "/login?status=verified",
            fetchOptions: { headers: captchaHeaders(token) },
        }));

        if (failed) {
            setNotice(undefined);
            setError(authErrorMessage(failed));
            return;
        }
        if ("twoFactorRedirect" in data && data.twoFactorRedirect) {
            const sent = await authClient.twoFactor.sendOtp();
            if (sent.error) {
                setError(authErrorMessage(sent.error));
                return;
            }
            setNotice(`We've emailed a sign-in code to ${email}.`);
            setStep("code");
            return;
        }
        finish();
    });

    const verifyCode = (form: FormData) => startTransition(async () => {
        setError(undefined);
        const { error: failed } = await authClient.twoFactor.verifyOtp({
            code: String(form.get("code") ?? "").trim(),
            trustDevice: form.get("trust") === "on",
        });
        if (failed) {
            setError(authErrorMessage(failed));
            return;
        }
        finish();
    });

    return (
        <AuthPanel
            title="Welcome back"
            description="Sign in to see your property, its incidents and reports."
            footer={(
                <>
                    New to Aerionic?{" "}
                    <TextLink to="/signup">Create an account</TextLink>
                </>
            )}
        >
            {step === "password" ? (
                <form action={signIn}>
                    <FieldGroup className="gap-6">
                        <AuthNotice status={notice} />
                        <TextField
                            id="email"
                            name="email"
                            type="email"
                            label="Email"
                            placeholder="you@company.co.uk"
                            autoComplete="username"
                            required
                        />
                        <PasswordField
                            id="password"
                            name="password"
                            label="Password"
                            autoComplete="current-password"
                            required
                        />

                        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
                            <Field orientation="horizontal" className="w-fit">
                                <Checkbox id="keep" name="keep" defaultChecked />
                                <FieldLabel htmlFor="keep">Keep me signed in</FieldLabel>
                            </Field>
                            <TextLink to="/forgot-password" size="sm">
                                Forgot password?
                            </TextLink>
                        </div>

                        <AuthNotice error={error} />
                        {captcha.widget}
                        <Button type="submit" className="w-full" disabled={isPending}>
                            {isPending ? "Signing in…" : "Sign in"}
                            <ArrowRightIcon data-icon="inline-end" />
                        </Button>
                    </FieldGroup>
                </form>
            ) : (
                <form action={verifyCode}>
                    <FieldGroup className="gap-6">
                        <AuthNotice status={notice} />
                        <TextField
                            id="code"
                            name="code"
                            label="Sign-in code"
                            inputMode="numeric"
                            autoComplete="one-time-code"
                            required
                        />
                        <Field orientation="horizontal" className="w-fit">
                            <Checkbox id="trust" name="trust" />
                            <FieldLabel htmlFor="trust">Don&apos;t ask again on this device</FieldLabel>
                        </Field>
                        <AuthNotice error={error} />
                        <Button type="submit" className="w-full" disabled={isPending}>
                            {isPending ? "Checking…" : "Continue"}
                            <ArrowRightIcon data-icon="inline-end" />
                        </Button>
                        <Button
                            type="button"
                            variant="link"
                            className="justify-self-center"
                            onClick={() => { setStep("password"); setNotice(undefined); setError(undefined); }}
                        >
                            Start again
                        </Button>
                    </FieldGroup>
                </form>
            )}
        </AuthPanel>
    );
}
