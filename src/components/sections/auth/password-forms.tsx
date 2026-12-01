"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ArrowRightIcon } from "lucide-react";

import { authClient, authErrorMessage } from "@client/auth";
import { captchaHeaders } from "@shared/captcha";
import { useCaptcha } from "@/hooks/captcha";
import { Link } from "@/components/link";
import { TextLink } from "@/components/typography";
import { Button } from "@/components/ui/button";
import { FieldGroup } from "@/components/ui/field";
import { PasswordField, TextField } from "@/components/sections/shared";
import { AuthNotice } from "./auth-notice";
import { AuthPanel } from "./auth-panel";

const backToLogin = <TextLink to="/login">Back to sign in</TextLink>;

/** Emails a link to choose a new password. Says the same whether or not the account exists. */
export function ForgotPasswordForm() {
    const captcha = useCaptcha();
    const [sentTo, setSentTo] = useState<string>();
    const [error, setError] = useState<string>();
    const [isPending, startTransition] = useTransition();

    const submit = (form: FormData) => startTransition(async () => {
        setError(undefined);
        const email = String(form.get("email") ?? "").trim();
        const { error: failed } = await captcha.withToken((token) => authClient.requestPasswordReset({
            email,
            redirectTo: "/reset-password",
            fetchOptions: { headers: captchaHeaders(token) },
        }));
        if (failed) {
            setError(authErrorMessage(failed));
            return;
        }
        setSentTo(email);
    });

    return (
        <AuthPanel
            title="Forgot your password?"
            description="Enter your account's email and we'll send you a link to choose a new one."
            footer={backToLogin}
        >
            {sentTo ? (
                <AuthNotice status={`If ${sentTo} has an account, a link is on its way. It works once, for an hour.`} />
            ) : (
                <form action={submit}>
                    <FieldGroup className="gap-6">
                        <TextField
                            id="email"
                            name="email"
                            type="email"
                            label="Email"
                            placeholder="you@company.co.uk"
                            autoComplete="username"
                            required
                        />
                        <AuthNotice error={error} />
                        {captcha.widget}
                        <Button type="submit" className="w-full" disabled={isPending}>
                            {isPending ? "Sending…" : "Send link"}
                            <ArrowRightIcon data-icon="inline-end" />
                        </Button>
                    </FieldGroup>
                </form>
            )}
        </AuthPanel>
    );
}

export interface ResetPasswordFormProps {
    /** From the emailed link; missing when the link was wrong or has expired. */
    token?: string;
}

/** Chooses a new password, or the first one of an account an admin added. */
export function ResetPasswordForm({ token }: ResetPasswordFormProps) {
    const router = useRouter();
    const [error, setError] = useState<string>();
    const [isPending, startTransition] = useTransition();

    const submit = (form: FormData) => startTransition(async () => {
        const newPassword = String(form.get("password") ?? "");
        if (newPassword !== form.get("password_confirm")) {
            setError("The passwords don't match.");
            return;
        }
        setError(undefined);

        const { error: failed } = await authClient.resetPassword({ newPassword, token });
        if (failed) {
            setError(authErrorMessage(failed));
            return;
        }
        router.replace("/login?status=password-set");
    });

    return (
        <AuthPanel
            title="Choose a password"
            description="At least 8 characters. You'll sign in with it from now on."
            footer={backToLogin}
        >
            {token ? (
                <form action={submit}>
                    <FieldGroup className="gap-6">
                        <PasswordField
                            id="password"
                            name="password"
                            label="New password"
                            autoComplete="new-password"
                            minLength={8}
                            maxLength={128}
                            required
                        />
                        <PasswordField
                            id="password_confirm"
                            name="password_confirm"
                            label="Repeat it"
                            autoComplete="new-password"
                            required
                        />
                        <AuthNotice error={error} />
                        <Button type="submit" className="w-full" disabled={isPending}>
                            {isPending ? "Saving…" : "Save password"}
                            <ArrowRightIcon data-icon="inline-end" />
                        </Button>
                    </FieldGroup>
                </form>
            ) : (
                <FieldGroup className="gap-6">
                    <AuthNotice error="This link has expired or was already used." />
                    <Button className="w-full" render={<Link to="/forgot-password" />}>
                        Get a new link
                        <ArrowRightIcon data-icon="inline-end" />
                    </Button>
                </FieldGroup>
            )}
        </AuthPanel>
    );
}
