"use client";

import { useState } from "react";
import { toast } from "sonner";
import { LaptopIcon, LogOutIcon } from "lucide-react";

import { authClient } from "@client/auth";
import { formatDate, formatTime } from "@shared/format";
import type { AccountSession } from "@type/account";
import { useAuthAction } from "@/hooks/auth-action";
import { TextP } from "@/components/typography";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import {
    Item,
    ItemActions,
    ItemContent,
    ItemDescription,
    ItemGroup,
    ItemMedia,
    ItemTitle,
} from "@/components/ui/item";
import { FieldRow, PasswordField } from "@/components/sections/shared";

const text = (form: FormData, name: string) => String(form.get(name) ?? "");

/** Needs the current password, so a session left open somewhere can't lock its owner out. */
export function PasswordSettings() {
    const [error, setError] = useState<string>();
    const { run, isPending } = useAuthAction();

    const submit = async (form: FormData) => {
        const newPassword = text(form, "new-password");
        if (newPassword !== text(form, "new-password-confirm")) {
            setError("The new passwords don't match.");
            return;
        }
        const signOutOthers = form.get("sign-out-others") === "on";
        setError(await run(
            () => authClient.changePassword({
                currentPassword: text(form, "current-password"),
                newPassword,
                revokeOtherSessions: signOutOthers,
            }),
            signOutOthers ? "Password changed. Your other devices are signed out." : "Password changed."
        ));
    };

    return (
        <Card size="sm">
            <CardHeader className="border-b border-border-soft">
                <CardTitle>Password</CardTitle>
            </CardHeader>
            <CardContent>
                <form action={submit}>
                    <FieldGroup className="gap-5">
                        <PasswordField
                            id="current-password"
                            name="current-password"
                            label="Current password"
                            autoComplete="current-password"
                            required
                        />
                        <FieldRow>
                            <PasswordField
                                id="new-password"
                                name="new-password"
                                label="New password"
                                autoComplete="new-password"
                                description="At least 8 characters."
                                minLength={8}
                                maxLength={128}
                                required
                            />
                            <PasswordField
                                id="new-password-confirm"
                                name="new-password-confirm"
                                label="Repeat it"
                                autoComplete="new-password"
                                required
                            />
                        </FieldRow>
                        <Field orientation="horizontal" className="w-fit">
                            <Checkbox id="sign-out-others" name="sign-out-others" defaultChecked />
                            <FieldLabel htmlFor="sign-out-others">Sign out my other devices</FieldLabel>
                        </Field>
                        {error && <FieldError>{error}</FieldError>}
                        <Button type="submit" size="sm" className="self-end" disabled={isPending}>
                            {isPending ? "Changing…" : "Change password"}
                        </Button>
                    </FieldGroup>
                </form>
            </CardContent>
        </Card>
    );
}

/**
 * Emailed sign-in codes on top of the password. Turning them on or off asks
 * for the password again.
 */
export function TwoFactorSettings({ enabled }: { enabled: boolean }) {
    const [open, setOpen] = useState(false);
    const [error, setError] = useState<string>();
    const { run, isPending } = useAuthAction();

    const submit = async (form: FormData) => {
        const password = text(form, "two-factor-password");
        const failed = enabled
            ? await run(() => authClient.twoFactor.disable({ password }), "Sign-in codes are off.")
            : await run(
                () => authClient.twoFactor.enable({ password, method: "otp" }),
                "Sign-in codes are on. You'll get one by email each time you sign in."
            );
        setError(failed);
        if (!failed) setOpen(false);
    };

    return (
        <Card size="sm">
            {/* one row: what it is, whether it's on, and the switch */}
            <CardHeader>
                <CardTitle>Two-step sign-in</CardTitle>
                <CardDescription>A code by email each time you sign in, as well as your password.</CardDescription>
                <CardAction>
                    <div className="flex items-center gap-3">
                        <Badge variant={enabled ? "success" : "outline"}>{enabled ? "On" : "Off"}</Badge>
                        <Dialog open={open} onOpenChange={(next) => { setOpen(next); setError(undefined); }}>
                            <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
                                {enabled ? "Turn off" : "Turn on"}
                            </Button>
                            <DialogContent>
                                <DialogHeader>
                                    <DialogTitle>{enabled ? "Turn off sign-in codes" : "Turn on sign-in codes"}</DialogTitle>
                                    <DialogDescription>Enter your password to confirm it&apos;s you.</DialogDescription>
                                </DialogHeader>
                                <form action={submit}>
                                    <FieldGroup className="gap-5">
                                        <PasswordField
                                            id="two-factor-password"
                                            name="two-factor-password"
                                            label="Password"
                                            autoComplete="current-password"
                                            required
                                        />
                                        {error && <FieldError>{error}</FieldError>}
                                    </FieldGroup>
                                    <DialogFooter className="mt-8">
                                        <Button type="submit" disabled={isPending}>
                                            {isPending ? "Saving…" : enabled ? "Turn off" : "Turn on"}
                                        </Button>
                                    </DialogFooter>
                                </form>
                            </DialogContent>
                        </Dialog>
                    </div>
                </CardAction>
            </CardHeader>
        </Card>
    );
}

/** Everywhere the account is signed in, with signing those devices out. */
export function SessionList({ sessions }: { sessions: AccountSession[] }) {
    const { run, isPending } = useAuthAction();
    const others = sessions.filter((session) => !session.current);

    const quick = async (action: Parameters<typeof run>[0], done: string) => {
        const failed = await run(action, done);
        if (failed) toast.error(failed);
    };

    return (
        <Card size="sm">
            <CardHeader className="border-b border-border-soft">
                <CardTitle>Signed-in devices</CardTitle>
                <CardDescription>Sign out anything you don&apos;t recognise, then change your password.</CardDescription>
                {others.length > 0 && (
                    <CardAction>
                        <Button
                            variant="outline"
                            size="xs"
                            disabled={isPending}
                            onClick={() => quick(() => authClient.revokeOtherSessions(), "Signed out your other devices.")}
                        >
                            Sign out others
                        </Button>
                    </CardAction>
                )}
            </CardHeader>
            <CardContent>
                {sessions.length ? (
                    <ItemGroup className="gap-0 has-data-[size=sm]:gap-0">
                        {sessions.map((session) => (
                            <Item key={session.id} role="listitem" variant="list" size="sm" className="first:pt-0 last:pb-0">
                                <ItemMedia variant="icon">
                                    <LaptopIcon />
                                </ItemMedia>
                                <ItemContent>
                                    <ItemTitle>
                                        {session.device}
                                        {session.current && <Badge variant="outline">This device</Badge>}
                                    </ItemTitle>
                                    <ItemDescription>
                                        {[session.ipAddress, `active ${formatDate(session.lastActive)}, ${formatTime(session.lastActive)}`]
                                            .filter(Boolean)
                                            .join(" · ")}
                                    </ItemDescription>
                                </ItemContent>
                                {!session.current && (
                                    <ItemActions>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="px-0"
                                            aria-label={`Sign out ${session.device}`}
                                            disabled={isPending}
                                            onClick={() => quick(
                                                () => authClient.revokeSession({ token: session.token }),
                                                `Signed out ${session.device}.`
                                            )}
                                        >
                                            <LogOutIcon />
                                        </Button>
                                    </ItemActions>
                                )}
                            </Item>
                        ))}
                    </ItemGroup>
                ) : (
                    <TextP variant="muted" size="sm">No sessions.</TextP>
                )}
            </CardContent>
        </Card>
    );
}
