import { ArrowRightIcon, FileTextIcon, PhoneCallIcon } from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { Link } from "@/components/link";
import { Section } from "@/components/section";
import { TextH3, TextP } from "@/components/typography";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

interface PanelProps {
    icon: LucideIcon;
    title: string;
    body: string;
    action: React.ReactNode;
}

function Panel({ icon: Icon, title, body, action }: PanelProps) {
    return (
        <Card variant="interactive" className="ring-0">
            <CardContent className="grid gap-4">
                <Icon className="size-6 text-primary" />
                <TextH3>{title}</TextH3>
                <TextP variant="muted">{body}</TextP>
                <div className="pt-1">{action}</div>
            </CardContent>
        </Card>
    );
}

/** The source's `.panels`: two cards butted together over a hairline. */
export function PartnersCta() {
    return (
        <Section spacing="half">
            <div className="grid gap-px bg-border-soft ring-1 ring-border-soft md:grid-cols-2">
                <Panel
                    icon={PhoneCallIcon}
                    title="Discuss a partnership"
                    body="Let's work out where your capability fits and what a first deployment together would look like."
                    action={
                        <Button render={<Link to="/discovery" />}>
                            Schedule a discovery call
                            <ArrowRightIcon data-icon="inline-end" />
                        </Button>
                    }
                />
                <Panel
                    icon={FileTextIcon}
                    title="Submit your capability"
                    body="Tell us about your solution, your operating history and the sites you already cover."
                    action={
                        <Button variant="outline" render={<Link to="/contact" />}>
                            Submit your capability
                            <ArrowRightIcon data-icon="inline-end" />
                        </Button>
                    }
                />
            </div>
        </Section>
    );
}
