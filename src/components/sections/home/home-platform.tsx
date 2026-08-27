import { ArrowRightIcon } from "lucide-react";

import { Link } from "@/components/link";
import { Section } from "@/components/section";
import { TextP, TextSpan } from "@/components/typography";
import { Button } from "@/components/ui/button";
import { FeatureList, NumberedRow } from "@/components/sections/shared";

interface Tier {
    title: React.ReactNode;
    body: string;
    linkLabel: string;
    features: readonly string[];
}

const TIERS: readonly Tier[] = [
    {
        title: "Aerionic Command",
        body: "Alarms, cameras, aircraft, teams and evidence in one screen, so an operator can decide in seconds instead of clicking between systems.",
        linkLabel: "See how Command works",
        features: [
            "Live alarm and sensor fusion",
            "Incident timeline per event",
            "Multi-site visibility",
            "Evidence library",
            "Team and asset management",
            "Reporting and analytics",
        ],
    },
    {
        title: (
            <>
                Command <TextSpan variant="color1">+ Aerial Response</TextSpan>
            </>
        ),
        body: "Aircraft launch from on-site docks, fly the alarm point autonomously, and stream thermal and optical confirmation back to the operator.",
        linkLabel: "See how aerial response works",
        features: [
            "Thermal and optical verification",
            "Two-way audio",
            "Autonomous routing and tracking",
            "Live streaming to Command",
            "High-output illumination",
            "Rated for night and weather",
        ],
    },
    {
        title: (
            <>
                Command{" "}
                <TextSpan variant="color1">+ Aerial &amp; Ground Response</TextSpan>
            </>
        ),
        body: "Overhead intelligence is passed to the people on the ground — guards, K9 handlers and mobile units — so an incident is closed, not just observed.",
        linkLabel: "See how coordinated response works",
        features: [
            "K9, guard and mobile dispatch",
            "Procedure-driven workflows",
            "Live intel for safer approach",
            "Communications hub",
            "Role-based coordination",
            "Post-incident review",
        ],
    },
];

export function HomePlatform() {
    return (
        <Section className="grid gap-11">
            <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,42ch)] lg:items-end lg:gap-20">
                <div className="grid gap-5">
                    <TextSpan variant="eyebrow" size="eyebrow" font="mono1">
                        The platform
                    </TextSpan>
                    <TextP size="h2" font="heading1">
                        Start with visibility.
                        <br />
                        Add reach when you need it.
                    </TextP>
                </div>
                <TextP variant="muted">
                    Three deployment tiers on one platform. Most sites begin at tier one
                    and grow into the others as risk, coverage or insurance requirements
                    change.
                </TextP>
            </div>

            <div className="border-t border-border-soft">
                {TIERS.map((tier, index) => (
                    <NumberedRow
                        key={tier.linkLabel}
                        index={index + 1}
                        title={tier.title}
                        body={tier.body}
                        action={
                            <Button
                                variant="link"
                                className="w-fit"
                                render={<Link to="/solutions" />}
                            >
                                {tier.linkLabel}
                                <ArrowRightIcon data-icon="inline-end" />
                            </Button>
                        }
                    >
                        <FeatureList items={tier.features} />
                    </NumberedRow>
                ))}
            </div>
        </Section>
    );
}
