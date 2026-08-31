import { ArrowRightIcon, CheckIcon } from "lucide-react";

import { TextH3, TextP, TextSpan } from "@/components/typography";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

export interface FormSuccessProps {
    title: string;
    body: string;
    /** Only rendered once the action returns them — never fabricated here. */
    reference?: string;
    email?: string;
    hint: string;
    resetLabel?: string;
    onReset: () => void;
}

/** The source's `.fdone` panel, shared by every enquiry form. */
export function FormSuccess({
    title,
    body,
    reference,
    email,
    hint,
    resetLabel = "Send another",
    onReset,
}: FormSuccessProps) {
    return (
        <div className="grid gap-5">
            <div className="grid size-11 place-items-center border border-color1-line bg-color1-background text-accent-foreground">
                <CheckIcon className="size-5" />
            </div>

            <TextH3>{title}</TextH3>

            <TextP variant="muted">{body}</TextP>

            {(reference || email) && (
                <>
                    <Separator variant="soft" />
                    <TextSpan variant="muted-soft" size="label" font="mono1">
                        {reference && <>Reference {reference} · </>}
                        confirmation to{" "}
                        {/* addresses are echoed back verbatim, never upper-cased */}
                        <span className="normal-case">{email || "your inbox"}</span>
                    </TextSpan>
                </>
            )}

            <TextP variant="muted-soft" size="sm">
                {hint}
            </TextP>

            <Button variant="outline" className="w-fit" onClick={onReset}>
                {resetLabel}
                <ArrowRightIcon data-icon="inline-end" />
            </Button>
        </div>
    );
}
