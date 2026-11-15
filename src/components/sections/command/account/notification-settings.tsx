"use client";

import { useTransition } from "react";

import { updateNotificationPreference } from "@/actions/command";
import type { NotificationPreferences } from "@type/command";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";

const NOTIFICATIONS = [
    { key: "incidentOpened", label: "Email me when an incident is opened" },
    { key: "passedToPolice", label: "Email me when an incident is passed to police" },
    { key: "weeklySummary", label: "Send me a weekly summary" },
] as const satisfies readonly { key: keyof NotificationPreferences; label: string }[];

/** Each box saves as it's ticked; there is no form to submit. */
export function NotificationSettings({ preferences }: { preferences: NotificationPreferences }) {
    const [, startTransition] = useTransition();

    return (
        <Card size="sm">
            <CardHeader className="border-b border-border-soft">
                <CardTitle>Notifications</CardTitle>
            </CardHeader>
            <CardContent>
                <FieldGroup className="gap-5">
                    {NOTIFICATIONS.map(({ key, label }) => (
                        <Field key={key} orientation="horizontal">
                            <Checkbox
                                id={`notify-${key}`}
                                defaultChecked={preferences[key]}
                                onCheckedChange={(checked) =>
                                    startTransition(() => updateNotificationPreference(key, checked))
                                }
                            />
                            <FieldLabel htmlFor={`notify-${key}`}>{label}</FieldLabel>
                        </Field>
                    ))}
                </FieldGroup>
            </CardContent>
        </Card>
    );
}
