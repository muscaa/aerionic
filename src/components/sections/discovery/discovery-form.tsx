"use client";

import { useState } from "react";
import { ArrowRightIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";
import {
    FieldRow,
    FieldShell,
    FormSuccess,
    SelectField,
    TextField,
} from "@/components/sections/shared";

const PARTNER_CATEGORIES = [
    "Aircraft & dock OEM or reseller",
    "UAS flight operator",
    "Payload & deterrence partner",
    "Monitoring & ARC partner",
    "K9 & mobile response partner",
    "Something else",
] as const;

const COMPANY_SIZES = ["1–10", "11–50", "51–200", "Over 200"] as const;

const TIME_WINDOWS = [
    "Morning (CET)",
    "Afternoon (CET)",
    "Evening (CET)",
    "Flexible",
] as const;

const TIMINGS = [
    "Exploring only",
    "Within 3 months",
    "Within 6 months",
    "Already have a live opportunity",
] as const;

interface Submission {
    reference: string;
    email: string;
}

export function DiscoveryForm() {
    const [submission, setSubmission] = useState<Submission | null>(null);

    function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const data = new FormData(event.currentTarget);

        // Integration point: POST `data` to the partnerships endpoint. The panel
        // below is shown straight away, so wire the request in before shipping.
        setSubmission({
            reference: `AER-${Math.floor(1000 + Math.random() * 9000)}`,
            email: String(data.get("email") ?? ""),
        });
    }

    if (submission) {
        return (
            <Card variant="glow">
                <CardContent>
                    <FormSuccess
                        title="Call request received."
                        body="Thanks — partnerships will come back with two or three slots that match your preferred window."
                        hint="Add anything you forgot by replying to the confirmation email."
                        reference={submission.reference}
                        email={submission.email}
                        onReset={() => setSubmission(null)}
                    />
                </CardContent>
            </Card>
        );
    }

    return (
        <Card variant="glow">
            <CardContent>
                <form onSubmit={handleSubmit}>
                    <FieldGroup className="gap-6">
                        <FieldRow>
                            <TextField
                                id="name"
                                name="name"
                                label="Full name"
                                placeholder="Alex Marin"
                                autoComplete="name"
                                required
                            />
                            <TextField
                                id="email"
                                name="email"
                                type="email"
                                label="Work email"
                                placeholder="alex@company.com"
                                autoComplete="email"
                                required
                            />
                            <TextField
                                id="company"
                                name="company"
                                label="Company"
                                placeholder="Company Ltd"
                                autoComplete="organization"
                                required
                            />
                            <TextField
                                id="role"
                                name="role"
                                label="Your role"
                                placeholder="Head of partnerships"
                                autoComplete="organization-title"
                            />
                        </FieldRow>

                        <FieldRow>
                            <SelectField
                                id="category"
                                name="category"
                                label="Partner category"
                                options={PARTNER_CATEGORIES}
                                required
                            />
                            <SelectField
                                id="size"
                                name="size"
                                label="Company size"
                                options={COMPANY_SIZES}
                            />
                            <TextField
                                id="regions"
                                name="regions"
                                label="Regions you operate in"
                                placeholder="UK, Benelux, UAE…"
                                required
                            />
                            <SelectField
                                id="window"
                                name="window"
                                label="Preferred time window"
                                options={TIME_WINDOWS}
                                required
                            />
                        </FieldRow>

                        <FieldRow>
                            <TextField
                                id="dates"
                                name="dates"
                                label="Preferred dates"
                                placeholder="e.g. week of 7 September"
                                description="Optional — we will send two or three slots back."
                            />
                            <SelectField
                                id="timing"
                                name="timing"
                                label="How soon are you looking to move?"
                                options={TIMINGS}
                            />
                        </FieldRow>

                        <FieldShell
                            id="agenda"
                            label="What would you like to cover?"
                            required
                        >
                            <Textarea
                                id="agenda"
                                name="agenda"
                                placeholder="What your capability does, which sites it already runs on, and where you think it fits alongside Aerionic."
                                required
                            />
                        </FieldShell>

                        <div className="flex flex-wrap items-center justify-between gap-5">
                            <Field
                                orientation="horizontal"
                                className="w-fit max-w-lg items-start"
                            >
                                <Checkbox
                                    id="consent"
                                    name="consent"
                                    className="mt-1"
                                    required
                                />
                                <FieldLabel htmlFor="consent">
                                    Contact me to arrange a partnership call and store
                                    these details for that purpose.
                                </FieldLabel>
                            </Field>

                            <Button type="submit">
                                Request the call
                                <ArrowRightIcon data-icon="inline-end" />
                            </Button>
                        </div>
                    </FieldGroup>
                </form>
            </CardContent>
        </Card>
    );
}
