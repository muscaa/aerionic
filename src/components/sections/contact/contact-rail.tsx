import { ArrowRightIcon } from "lucide-react";

import { Link } from "@/components/link";
import { TextP, TextSpan } from "@/components/typography";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const STEPS = [
    {
        title: "We read your layout",
        detail: "Fence line, blind spots, and where a dock could physically sit.",
    },
    {
        title: "We size the alarm load",
        detail: "How many alarms a week, and how many turn out to be real.",
    },
    {
        title: "45-minute walkthrough",
        detail: "The platform running against your site, not a generic demo.",
    },
    {
        title: "Written recommendation",
        detail: "Tier, coverage, pilot scope and indicative pricing.",
    },
];

const CHECKLIST = [
    "A site plan or satellite screenshot",
    "Your current camera and alarm inventory",
    "Who responds today, and how long they take",
    "Any insurer or regulator requirements",
];

function RailBlock({ title, children }: { title: string; children: React.ReactNode }) {
    return (
        <Card size="sm" className="ring-0">
            <CardContent className="grid gap-4">
                <TextSpan variant="muted-soft" size="label" font="mono1">
                    {title}
                </TextSpan>
                {children}
            </CardContent>
        </Card>
    );
}

export function ContactRail() {
    return (
        <aside className="grid h-fit gap-px bg-border-soft ring-1 ring-border-soft">
            <RailBlock title="What happens next">
                <ol className="grid gap-4">
                    {STEPS.map((step, index) => (
                        <li key={step.title} className="relative grid gap-1 pl-9">
                            <TextSpan
                                variant="color1"
                                size="label"
                                font="mono2"
                                className="absolute top-0.5 left-0"
                            >
                                {String(index + 1).padStart(2, "0")}
                            </TextSpan>
                            <TextSpan font="heading2" className="text-foreground">
                                {step.title}
                            </TextSpan>
                            <TextP variant="muted" size="sm">
                                {step.detail}
                            </TextP>
                        </li>
                    ))}
                </ol>
            </RailBlock>

            <RailBlock title="Useful to have ready">
                <ul className="grid gap-3">
                    {CHECKLIST.map((item) => (
                        <li key={item} className="flex gap-3">
                            <span
                                aria-hidden="true"
                                className="mt-2 size-1.5 shrink-0 rotate-45 bg-primary"
                            />
                            <TextSpan variant="foreground-soft" size="sm">
                                {item}
                            </TextSpan>
                        </li>
                    ))}
                </ul>
                <TextP variant="muted-soft" size="sm">
                    None of this is mandatory — send what you have and we&apos;ll work
                    with it.
                </TextP>
            </RailBlock>

            <RailBlock title="Not a site owner?">
                <TextP variant="muted" size="sm">
                    If you build aircraft, fly them, or run response teams, the partner
                    route is a better fit.
                </TextP>
                <Button
                    variant="link"
                    className="w-fit"
                    // Switch to `to` once src/app/partners exists and UrlRoute includes it.
                    render={<Link href="/partners" />}
                >
                    See partner categories
                    <ArrowRightIcon data-icon="inline-end" />
                </Button>
            </RailBlock>
        </aside>
    );
}
