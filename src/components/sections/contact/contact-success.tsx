import { ArrowRightIcon, CheckIcon } from "lucide-react";

import { TextH3, TextP, TextSpan } from "@/components/typography";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

export interface ContactSuccessProps {
    reference: string;
    email: string;
    onReset: () => void;
}

export function ContactSuccess({ reference, email, onReset }: ContactSuccessProps) {
    return (
        <div className="grid gap-5">
            <div className="grid size-11 place-items-center border border-color1-line bg-color1-background text-accent-foreground">
                <CheckIcon className="size-5" />
            </div>

            <TextH3>Site details received.</TextH3>

            <TextP variant="muted">
                Thanks — your enquiry is with our site team. We&apos;ll review the layout
                and come back with a recommended tier and what a pilot would involve.
            </TextP>

            <Separator variant="soft" />

            <TextSpan variant="muted-soft" size="label" font="mono1">
                Reference {reference} · confirmation to{" "}
                {/* addresses are echoed back verbatim, never upper-cased */}
                <span className="normal-case">{email || "your inbox"}</span>
            </TextSpan>

            <TextP variant="muted-soft" size="sm">
                If it is urgent, reply to the confirmation email and it will be picked up
                the same day.
            </TextP>

            <Button variant="outline" className="w-fit" onClick={onReset}>
                Send another
                <ArrowRightIcon data-icon="inline-end" />
            </Button>
        </div>
    );
}
