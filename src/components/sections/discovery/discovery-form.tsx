"use client";

import { useEffect, useState } from "react";
import { ArrowRightIcon } from "lucide-react";

import { useCaptcha } from "@/hooks/captcha";
import { useDiscovery } from "@/hooks/discovery";
import {
    COMPANY_SIZES,
    PARTNER_CATEGORIES,
    TIMINGS,
    TIME_WINDOWS,
} from "@type/discovery";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";
import {
    FieldRow,
    FieldShell,
    FormSuccess,
    SelectField,
    TextField,
} from "@/components/sections/shared";

function DiscoveryFormFields({ onReset }: { onReset: () => void }) {
    const { state, action, isPending, errors, error, succeeded } = useDiscovery();
    const captcha = useCaptcha();
    const { reset: resetCaptcha } = captcha;

    // each token works once: get a new one after every attempt
    useEffect(() => {
        if (state) resetCaptcha();
    }, [state, resetCaptcha]);

    if (succeeded) {
        return (
            <FormSuccess
                title="Call request received."
                body="Thanks — partnerships will come back with two or three slots that match your preferred window."
                hint="Add anything you forgot by replying to the confirmation email."
                onReset={onReset}
            />
        );
    }

    return (
        <form action={action}>
            <FieldGroup className="gap-6">
                <FieldRow>
                    <TextField
                        id="name"
                        name="name"
                        label="Full name"
                        placeholder="Alex Marin"
                        autoComplete="name"
                        required
                        errors={errors?.name?.errors}
                    />
                    <TextField
                        id="email"
                        name="email"
                        type="email"
                        label="Work email"
                        placeholder="alex@company.com"
                        autoComplete="email"
                        required
                        errors={errors?.email?.errors}
                    />
                    <TextField
                        id="company"
                        name="company"
                        label="Company"
                        placeholder="Company Ltd"
                        autoComplete="organization"
                        required
                        errors={errors?.company?.errors}
                    />
                    <TextField
                        id="role"
                        name="role"
                        label="Your role"
                        placeholder="Head of partnerships"
                        autoComplete="organization-title"
                        errors={errors?.role?.errors}
                    />
                </FieldRow>

                <FieldRow>
                    <SelectField
                        id="category"
                        name="category"
                        label="Partner category"
                        options={PARTNER_CATEGORIES}
                        required
                        errors={errors?.category?.errors}
                    />
                    <SelectField
                        id="size"
                        name="size"
                        label="Company size"
                        options={COMPANY_SIZES}
                        errors={errors?.size?.errors}
                    />
                    <TextField
                        id="regions"
                        name="regions"
                        label="Regions you operate in"
                        placeholder="UK, Benelux, UAE…"
                        required
                        errors={errors?.regions?.errors}
                    />
                    <SelectField
                        id="window"
                        name="window"
                        label="Preferred time window"
                        options={TIME_WINDOWS}
                        required
                        errors={errors?.window?.errors}
                    />
                </FieldRow>

                <FieldRow>
                    <TextField
                        id="dates"
                        name="dates"
                        label="Preferred dates"
                        placeholder="e.g. week of 7 September"
                        description="Optional — we will send two or three slots back."
                        errors={errors?.dates?.errors}
                    />
                    <SelectField
                        id="timing"
                        name="timing"
                        label="How soon are you looking to move?"
                        options={TIMINGS}
                        errors={errors?.timing?.errors}
                    />
                </FieldRow>

                <FieldShell
                    id="agenda"
                    label="What would you like to cover?"
                    required
                    errors={errors?.agenda?.errors}
                >
                    <Textarea
                        id="agenda"
                        name="agenda"
                        placeholder="What your capability does, which sites it already runs on, and where you think it fits alongside Aerionic."
                        required
                        aria-invalid={errors?.agenda?.errors?.length ? true : undefined}
                    />
                </FieldShell>

                {error && <FieldError>{error}</FieldError>}
                {captcha.widget}

                <div className="flex flex-wrap items-center justify-between gap-5">
                    <Field
                        orientation="horizontal"
                        className="w-fit max-w-lg flex-wrap items-start"
                        data-invalid={errors?.consent?.errors?.length || undefined}
                    >
                        <Checkbox
                            id="consent"
                            name="consent"
                            className="mt-1"
                            required
                        />
                        <FieldLabel htmlFor="consent">
                            Contact me to arrange a partnership call and store these
                            details for that purpose.
                        </FieldLabel>
                        {errors?.consent?.errors?.length ? (
                            <FieldError
                                className="w-full"
                                errors={errors.consent.errors.map((message: string) => ({
                                    message,
                                }))}
                            />
                        ) : null}
                    </Field>

                    <Button type="submit" disabled={isPending}>
                        {isPending ? "Sending…" : "Request the call"}
                        <ArrowRightIcon data-icon="inline-end" />
                    </Button>
                </div>
            </FieldGroup>
        </form>
    );
}

export function DiscoveryForm() {
    // Remounting is the reset: it clears the action state back to its initial value.
    const [attempt, setAttempt] = useState(0);

    return (
        <Card variant="glow">
            <CardContent>
                <DiscoveryFormFields
                    key={attempt}
                    onReset={() => setAttempt((n) => n + 1)}
                />
            </CardContent>
        </Card>
    );
}
