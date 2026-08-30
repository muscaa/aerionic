import { ArrowRightIcon } from "lucide-react";

import { Link } from "@/components/link";
import { TextP, TextSpan } from "@/components/typography";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const AGENDA = [
    {
        title: "Your capability",
        detail: "What you build or operate, and where it is already proven.",
    },
    {
        title: "The fit",
        detail: "Which partner category you sit in and what that means commercially.",
    },
    {
        title: "Integration",
        detail: "APIs, data flow and what work each side would need to do.",
    },
    {
        title: "A first site",
        detail: "What a scoped pilot on a live customer site would involve.",
    },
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

export function DiscoveryRail() {
    return (
        <aside className="grid h-fit gap-px bg-border-soft ring-1 ring-border-soft">
            <RailBlock title="What the call covers">
                <ol className="grid gap-4">
                    {AGENDA.map((item, index) => (
                        <li key={item.title} className="relative grid gap-1 pl-9">
                            <TextSpan
                                variant="color1"
                                size="label"
                                font="mono2"
                                className="absolute top-0.5 left-0"
                            >
                                {String(index + 1).padStart(2, "0")}
                            </TextSpan>
                            <TextSpan font="heading2" className="text-foreground">
                                {item.title}
                            </TextSpan>
                            <TextP variant="muted" size="sm">
                                {item.detail}
                            </TextP>
                        </li>
                    ))}
                </ol>
            </RailBlock>

            <RailBlock title="Who joins">
                <TextP variant="muted" size="sm">
                    Someone from partnerships and, where it is a technical fit, an
                    engineer. Bring whoever needs to hear the answers first-hand.
                </TextP>
            </RailBlock>

            <RailBlock title="Rather send documents first?">
                <TextP variant="muted" size="sm">
                    If you would prefer we read before we talk, submit your capability
                    and we will come to the call already briefed.
                </TextP>
                {/* TODO: point at /capability once that page exists. */}
                <Button
                    variant="link"
                    className="w-fit"
                    render={<Link to="/contact" />}
                >
                    Submit your capability
                    <ArrowRightIcon data-icon="inline-end" />
                </Button>
            </RailBlock>
        </aside>
    );
}
