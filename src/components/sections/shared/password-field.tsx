"use client";

import { useState } from "react";
import { EyeIcon, EyeOffIcon } from "lucide-react";

import {
    InputGroup,
    InputGroupAddon,
    InputGroupButton,
    InputGroupInput,
} from "@/components/ui/input-group";
import { FieldShell } from "./form-fields";

export type PasswordFieldProps = Omit<React.ComponentProps<"input">, "type"> & {
    id: string;
    label: string;
    description?: string;
    errors?: string[];
};

/** A `TextField` for passwords, with a toggle to show what was typed. */
export function PasswordField({
    id,
    label,
    required,
    description,
    errors,
    ...props
}: PasswordFieldProps) {
    const [visible, setVisible] = useState(false);

    return (
        <FieldShell
            id={id}
            label={label}
            required={required}
            description={description}
            errors={errors}
        >
            <InputGroup>
                <InputGroupInput
                    id={id}
                    type={visible ? "text" : "password"}
                    required={required}
                    aria-invalid={errors?.length ? true : undefined}
                    {...props}
                />
                <InputGroupAddon align="inline-end">
                    <InputGroupButton
                        size="icon-xs"
                        aria-label={visible ? "Hide password" : "Show password"}
                        aria-pressed={visible}
                        onClick={() => setVisible((v) => !v)}
                    >
                        {visible ? <EyeOffIcon /> : <EyeIcon />}
                    </InputGroupButton>
                </InputGroupAddon>
            </InputGroup>
        </FieldShell>
    );
}
