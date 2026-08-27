"use client";

import { useState } from "react";
import { ArrowRightIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { ContactSuccess } from "./contact-success";

const SITE_TYPES = [
    "Logistics or warehousing",
    "Vehicle compound",
    "Plant & equipment depot",
    "Manufacturing or industrial",
    "Construction site",
    "Private estate or residential",
    "Other",
] as const;

const SITE_COUNTS = ["1", "2–5", "6–20", "More than 20"] as const;

const PERIMETERS = [
    "Under 500 m",
    "500 m – 1 km",
    "1–3 km",
    "Over 3 km",
    "Not sure",
] as const;

const ALARM_VOLUMES = [
    "Under 5",
    "5–20",
    "20–50",
    "More than 50",
    "Not measured",
] as const;

const CONTACT_PREFERENCES = ["Email", "Phone call", "Video call"] as const;

interface FieldShellProps {
    id: string;
    label: string;
    required?: boolean;
    children: React.ReactNode;
}

function FieldShell({ id, label, required, children }: FieldShellProps) {
    return (
        <Field>
            <FieldLabel htmlFor={id}>
                {label}
                {required && <em>*</em>}
            </FieldLabel>
            {children}
        </Field>
    );
}

type TextFieldProps = React.ComponentProps<typeof Input> & {
    id: string;
    label: string;
};

function TextField({ id, label, required, ...props }: TextFieldProps) {
    return (
        <FieldShell id={id} label={label} required={required}>
            <Input id={id} required={required} {...props} />
        </FieldShell>
    );
}

interface SelectFieldProps {
    id: string;
    name: string;
    label: string;
    options: readonly string[];
    required?: boolean;
}

function SelectField({ id, name, label, options, required }: SelectFieldProps) {
    return (
        <FieldShell id={id} label={label} required={required}>
            <Select name={name} required={required}>
                <SelectTrigger id={id}>
                    <SelectValue placeholder="Select…" />
                </SelectTrigger>
                <SelectContent>
                    {options.map((option) => (
                        <SelectItem key={option} value={option}>
                            {option}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
        </FieldShell>
    );
}

function FieldRow({ children }: { children: React.ReactNode }) {
    return <div className="grid gap-5 sm:grid-cols-2">{children}</div>;
}

interface Submission {
    reference: string;
    email: string;
}

export function ContactForm() {
    const [submission, setSubmission] = useState<Submission | null>(null);

    function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const data = new FormData(event.currentTarget);

        // Integration point: POST `data` to the enquiries endpoint. The panel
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
                    <ContactSuccess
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
                                id="phone"
                                name="phone"
                                type="tel"
                                label="Phone"
                                placeholder="Optional"
                                autoComplete="tel"
                            />
                        </FieldRow>

                        <FieldRow>
                            <SelectField
                                id="site-type"
                                name="site_type"
                                label="Site type"
                                options={SITE_TYPES}
                                required
                            />
                            <SelectField
                                id="sites"
                                name="sites"
                                label="Number of sites"
                                options={SITE_COUNTS}
                                required
                            />
                            <TextField
                                id="location"
                                name="location"
                                label="Site location"
                                placeholder="Town, region or country"
                                required
                            />
                            <SelectField
                                id="perimeter"
                                name="perimeter"
                                label="Approximate perimeter"
                                options={PERIMETERS}
                            />
                        </FieldRow>

                        <FieldRow>
                            <SelectField
                                id="alarms"
                                name="alarms"
                                label="Alarms per week"
                                options={ALARM_VOLUMES}
                            />
                            <SelectField
                                id="contact-pref"
                                name="contact_pref"
                                label="Preferred contact"
                                options={CONTACT_PREFERENCES}
                            />
                        </FieldRow>

                        <FieldShell
                            id="problem"
                            label="What are you trying to solve"
                            required
                        >
                            <Textarea
                                id="problem"
                                name="problem"
                                placeholder="Theft from the yard overnight, alarms nobody can verify, response times that are too slow — whatever is actually happening."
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
                                    Send me a response about my site. I understand
                                    Aerionic will store these details to answer my
                                    enquiry.
                                </FieldLabel>
                            </Field>

                            <Button type="submit">
                                Send site details
                                <ArrowRightIcon data-icon="inline-end" />
                            </Button>
                        </div>
                    </FieldGroup>
                </form>
            </CardContent>
        </Card>
    );
}
