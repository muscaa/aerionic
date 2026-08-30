import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

export interface FieldShellProps {
    id: string;
    label: string;
    required?: boolean;
    /** Optional hint printed under the control. */
    description?: string;
    children: React.ReactNode;
}

export function FieldShell({
    id,
    label,
    required,
    description,
    children,
}: FieldShellProps) {
    return (
        <Field>
            <FieldLabel htmlFor={id}>
                {label}
                {required && <em>*</em>}
            </FieldLabel>
            {children}
            {description && <FieldDescription>{description}</FieldDescription>}
        </Field>
    );
}

export type TextFieldProps = React.ComponentProps<typeof Input> & {
    id: string;
    label: string;
    description?: string;
};

export function TextField({
    id,
    label,
    required,
    description,
    ...props
}: TextFieldProps) {
    return (
        <FieldShell
            id={id}
            label={label}
            required={required}
            description={description}
        >
            <Input id={id} required={required} {...props} />
        </FieldShell>
    );
}

export interface SelectFieldProps {
    id: string;
    name: string;
    label: string;
    options: readonly string[];
    required?: boolean;
    description?: string;
}

export function SelectField({
    id,
    name,
    label,
    options,
    required,
    description,
}: SelectFieldProps) {
    return (
        <FieldShell
            id={id}
            label={label}
            required={required}
            description={description}
        >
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

/**
 * `items-start` matters: when one field in the row carries a hint the row grows,
 * and without it the neighbouring control stretches to match — which is what
 * leaves the select taller than the input beside it in the original markup.
 */
export function FieldRow({ children }: { children: React.ReactNode }) {
    return (
        <div className="grid items-start gap-5 sm:grid-cols-2">{children}</div>
    );
}
