import { ArrowRightIcon } from "lucide-react";

import { Link } from "@/components/link";
import { Section } from "@/components/section";
import { TextP, TextSpan } from "@/components/typography";
import { Button } from "@/components/ui/button";
import {
    FeatureList,
    NumberedRow,
    SectionHeading,
} from "@/components/sections/shared";

interface Tier {
    title: React.ReactNode;
    body: string;
    linkLabel: string;
    features: readonly string[];
}

const TIERS: readonly Tier[] = [
    {
        title: (
            <>
                Command <TextSpan variant="muted-soft">— the software</TextSpan>
            </>
        ),
        body: "Alarms, cameras, aircraft, teams and evidence on one screen, so an operator can decide in seconds instead of clicking between four systems. Works with the cameras and sensors you already own.",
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
                Command <TextSpan variant="color1">+ the drone</TextSpan>
            </>
        ),
        body: "A drone and its dock installed on your site. It launches on the alarm, flies the point on its own, streams thermal and daylight video back, and can light up and speak to whoever is there.",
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
                Command <TextSpan variant="color1">+ drone + people</TextSpan>
            </>
        ),
        body: "We add the response itself: guards, K9 handlers and mobile units, dispatched through the same system and guided by the live view from overhead. The incident gets closed, not just recorded.",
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
            <SectionHeading
                split
                eyebrow="What you buy"
                title={
                    <>
                        Three levels.
                        <br />
                        Start where you need to.
                    </>
                }
            >
                <TextP variant="muted">
                    You don&apos;t have to buy all of it. Most sites start with the
                    software, add the drone once they&apos;ve seen how many callouts are
                    false alarms, and add ground response last.
                </TextP>
            </SectionHeading>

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
