"use client";

import { useState } from "react";

import { authClient } from "@client/auth";
import { useAuthAction } from "@/hooks/auth-action";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FieldError, FieldGroup } from "@/components/ui/field";
import { FieldRow, TextField } from "@/components/sections/shared";

export interface AccountDetailsProps {
    name: string;
    company: string;
    accountType: string;
}

/** The signed-in user's details: their name is theirs to change, the rest comes from their account. */
export function AccountDetails({ name, company, accountType }: AccountDetailsProps) {
    const [error, setError] = useState<string>();
    const { run, isPending } = useAuthAction();

    const submit = async (form: FormData) => {
        const next = String(form.get("name") ?? "").trim();
        if (!next || next === name) return;
        setError(await run(() => authClient.updateUser({ name: next }), "Saved your name."));
    };

    return (
        <Card size="sm">
            <CardHeader className="border-b border-border-soft">
                <CardTitle>Your details</CardTitle>
            </CardHeader>
            <CardContent>
                {/* keyed by the saved name: a new one starts the form over from it, rather than changing a default under it */}
                <form key={name} action={submit}>
                    <FieldGroup className="gap-5">
                        <TextField
                            id="account-name"
                            name="name"
                            label="Full name"
                            defaultValue={name}
                            autoComplete="name"
                            maxLength={100}
                            required
                        />
                        <FieldRow>
                            <TextField id="account-company" label="Company" value={company} readOnly disabled />
                            <TextField id="account-type" label="Account type" value={accountType} readOnly disabled />
                        </FieldRow>
                        {error && <FieldError>{error}</FieldError>}
                        <Button type="submit" size="sm" className="self-end" disabled={isPending}>
                            {isPending ? "Saving…" : "Save"}
                        </Button>
                    </FieldGroup>
                </form>
            </CardContent>
        </Card>
    );
}

/**
 * Changing the address takes two emails: the current address confirms it, then
 * the new one is verified. Only then does the account switch over.
 */
export function EmailSettings({ email }: { email: string }) {
    const [error, setError] = useState<string>();
    const { run, isPending } = useAuthAction();

    const submit = async (form: FormData) => {
        const newEmail = String(form.get("new-email") ?? "").trim();
        if (newEmail.toLowerCase() === email.toLowerCase()) {
            setError("That's already your email.");
            return;
        }
        setError(await run(
            () => authClient.changeEmail({ newEmail, callbackURL: "/command/account" }),
            `Check ${email}: confirm the change from the email we sent, then verify ${newEmail}.`
        ));
    };

    return (
        <Card size="sm">
            <CardHeader className="border-b border-border-soft">
                <CardTitle>Email</CardTitle>
            </CardHeader>
            <CardContent>
                <form action={submit}>
                    <FieldGroup className="gap-5">
                        <FieldRow>
                            <TextField id="current-email" label="Current email" type="email" value={email} readOnly disabled />
                            <TextField
                                id="new-email"
                                name="new-email"
                                label="New email"
                                type="email"
                                autoComplete="email"
                                description="You keep signing in with the current one until both emails are confirmed."
                                required
                            />
                        </FieldRow>
                        {error && <FieldError>{error}</FieldError>}
                        <Button type="submit" size="sm" className="self-end" disabled={isPending}>
                            {isPending ? "Sending…" : "Change email"}
                        </Button>
                    </FieldGroup>
                </form>
            </CardContent>
        </Card>
    );
}
