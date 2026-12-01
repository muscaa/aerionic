"use client";

import { useEffect, useState } from "react";
import { ArrowRightIcon } from "lucide-react";

import { useCaptcha } from "@/hooks/captcha";
import { useContact } from "@/hooks/contact";
import {
    ALARM_VOLUMES,
    CONTACT_PREFERENCES,
    PERIMETERS,
    SITE_COUNTS,
    SITE_TYPES,
} from "@type/contact";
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

function ContactFormFields({ onReset }: { onReset: () => void }) {
    const { state, action, isPending, errors, error, succeeded } = useContact();
    const captcha = useCaptcha();
    const { reset: resetCaptcha } = captcha;

    // each token works once: get a new one after every attempt
    useEffect(() => {
        if (state) resetCaptcha();
    }, [state, resetCaptcha]);

    if (succeeded) {
        return (
            <FormSuccess
                title="Site details received."
                body="Thanks — your enquiry is with our site team. We'll review the layout and come back with a recommended tier and what a pilot would involve."
                hint="If it is urgent, reply to the confirmation email and it will be picked up the same day."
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
                        id="phone"
                        name="phone"
                        type="tel"
                        label="Phone"
                        placeholder="Optional"
                        autoComplete="tel"
                        errors={errors?.phone?.errors}
                    />
                </FieldRow>

                <FieldRow>
                    <SelectField
                        id="site-type"
                        name="site_type"
                        label="Site type"
                        options={SITE_TYPES}
                        required
                        errors={errors?.site_type?.errors}
                    />
                    <SelectField
                        id="sites"
                        name="sites"
                        label="Number of sites"
                        options={SITE_COUNTS}
                        required
                        errors={errors?.sites?.errors}
                    />
                    <TextField
                        id="location"
                        name="location"
                        label="Site location"
                        placeholder="Town, region or country"
                        required
                        errors={errors?.location?.errors}
                    />
                    <SelectField
                        id="perimeter"
                        name="perimeter"
                        label="Approximate perimeter"
                        options={PERIMETERS}
                        errors={errors?.perimeter?.errors}
                    />
                </FieldRow>

                <FieldRow>
                    <SelectField
                        id="alarms"
                        name="alarms"
                        label="Alarms per week"
                        options={ALARM_VOLUMES}
                        errors={errors?.alarms?.errors}
                    />
                    <SelectField
                        id="contact-pref"
                        name="contact_pref"
                        label="Preferred contact"
                        options={CONTACT_PREFERENCES}
                        errors={errors?.contact_pref?.errors}
                    />
                </FieldRow>

                <FieldShell
                    id="problem"
                    label="What are you trying to solve"
                    required
                    errors={errors?.problem?.errors}
                >
                    <Textarea
                        id="problem"
                        name="problem"
                        placeholder="Theft from the yard overnight, alarms nobody can verify, response times that are too slow — whatever is actually happening."
                        required
                        aria-invalid={errors?.problem?.errors?.length ? true : undefined}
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
                            Send me a response about my site. I understand Aerionic will
                            store these details to answer my enquiry.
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
                        {isPending ? "Sending…" : "Send site details"}
                        <ArrowRightIcon data-icon="inline-end" />
                    </Button>
                </div>
            </FieldGroup>
        </form>
    );
}

export function ContactForm() {
    // Remounting is the reset: it clears the action state back to its initial value.
    const [attempt, setAttempt] = useState(0);

    return (
        <Card variant="glow">
            <CardContent>
                <ContactFormFields
                    key={attempt}
                    onReset={() => setAttempt((n) => n + 1)}
                />
            </CardContent>
        </Card>
    );
}
