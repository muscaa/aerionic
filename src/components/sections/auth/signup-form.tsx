import { ArrowRightIcon } from "lucide-react";

import { signup } from "@/actions/auth";
import { PROPERTY_KINDS } from "@type/command";
import { TextLink } from "@/components/typography";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import {
    FieldRow,
    PasswordField,
    SelectField,
    TextField,
} from "@/components/sections/shared";
import { AuthPanel } from "./auth-panel";

export function SignupForm() {
    return (
        <AuthPanel
            title="Create your account"
            description="Set up your owner portal in a minute. You can add more properties later."
            footer={(
                <>
                    Already have an account?{" "}
                    <TextLink to="/login">Sign in</TextLink>
                </>
            )}
        >
            <form action={signup}>
                <FieldGroup className="gap-6">
                    <FieldRow>
                        <TextField
                            id="name"
                            name="name"
                            label="Full name"
                            placeholder="Jane Smith"
                            autoComplete="name"
                            required
                        />
                        <TextField
                            id="company"
                            name="company"
                            label="Company"
                            placeholder="Smith Estates Ltd"
                            autoComplete="organization"
                            required
                        />
                    </FieldRow>
                    <TextField
                        id="email"
                        name="email"
                        type="email"
                        label="Work email"
                        placeholder="you@company.co.uk"
                        autoComplete="email"
                        required
                    />
                    <FieldRow>
                        <TextField
                            id="property_name"
                            name="property_name"
                            label="Property name"
                            placeholder="e.g. Northfield Depot"
                            required
                        />
                        <SelectField
                            id="property_kind"
                            name="property_kind"
                            label="Property type"
                            options={PROPERTY_KINDS}
                            required
                        />
                    </FieldRow>
                    <TextField
                        id="address"
                        name="address"
                        label="Property address"
                        placeholder="Street, town, postcode"
                        autoComplete="street-address"
                        required
                    />
                    <FieldRow>
                        <PasswordField
                            id="password"
                            name="password"
                            label="Password"
                            description="At least 8 characters."
                            autoComplete="new-password"
                            minLength={8}
                            required
                        />
                        <PasswordField
                            id="password_confirm"
                            name="password_confirm"
                            label="Confirm password"
                            autoComplete="new-password"
                            required
                        />
                    </FieldRow>

                    <Field orientation="horizontal" className="items-start">
                        <Checkbox id="terms" name="terms" className="mt-1" required />
                        {/* TODO: link the terms and privacy notice once those pages exist */}
                        <FieldLabel htmlFor="terms">
                            I agree to the terms of service and privacy notice.
                        </FieldLabel>
                    </Field>

                    <Button type="submit" className="w-full">
                        Create account
                        <ArrowRightIcon data-icon="inline-end" />
                    </Button>
                </FieldGroup>
            </form>
        </AuthPanel>
    );
}
