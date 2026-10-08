import { ArrowRightIcon } from "lucide-react";

import { login } from "@/actions/auth";
import { TextLink } from "@/components/typography";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { PasswordField, TextField } from "@/components/sections/shared";
import { AuthPanel } from "./auth-panel";

export function LoginForm() {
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
            <form action={login}>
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
                        {/* TODO: point at the password reset flow once it exists */}
                        <TextLink href="#" size="sm">
                            Forgot password?
                        </TextLink>
                    </div>

                    <Button type="submit" className="w-full">
                        Sign in
                        <ArrowRightIcon data-icon="inline-end" />
                    </Button>
                </FieldGroup>
            </form>
        </AuthPanel>
    );
}
