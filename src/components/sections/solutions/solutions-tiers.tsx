import { cn } from "@shared/shadcn/utils";
import { Section } from "@/components/section";
import { TextH2, TextP, TextSpan } from "@/components/typography";
import { FeatureList, Shot, ShotImage } from "@/components/sections/shared";
import { AerialCameraModes } from "./aerial-camera-modes";

interface TierProps {
    eyebrow: string;
    title: string;
    body: string;
    features: readonly string[];
    visual: React.ReactNode;
    /** Places the visual first, matching the source's `.split--flip`. */
    flip?: boolean;
}

function Tier({ eyebrow, title, body, features, visual, flip }: TierProps) {
    return (
        <Section className="grid items-center gap-8 lg:grid-cols-2 lg:gap-16">
            <div className="grid gap-5">
                <TextSpan variant="eyebrow" size="eyebrow" font="mono1">
                    {eyebrow}
                </TextSpan>
                <TextH2>{title}</TextH2>
                <TextP variant="muted">{body}</TextP>
                <FeatureList items={features} className="pt-1" />
            </div>
            <div className={cn(flip && "lg:order-first")}>{visual}</div>
        </Section>
    );
}

export function SolutionsTiers() {
    return (
        <>
            <Tier
                eyebrow="Tier 01"
                title="Command — the software"
                body="Most sites don't lack cameras — they lack one place to make sense of them. Command pulls every feed, alarm and team position into a single operating picture, with the incident timeline building itself as the operator works."
                features={[
                    "Unified alarms from sensors and cameras",
                    "Live video and thermal with playback",
                    "Evidence capture and secure storage",
                    "Incident workflow and audit trail",
                    "Role-based access for teams",
                    "Multi-site rollups and reporting",
                ]}
                visual={
                    <Shot
                        alt="Operators at workstations in a 24/7 monitoring control room"
                        ratio="4/3"
                    >
                        <ShotImage name="crew" />
                    </Shot>
                }
            />

            <Tier
                flip
                eyebrow="Tier 02"
                title="The drone that checks"
                body="The aircraft leaves the dock the moment an alarm is raised and flies the point on its own — no pilot called out, no van dispatched to look. The operator has thermal and daylight confirmation overhead in under a minute, and can light the area, speak to whoever is there and follow them from the same screen."
                features={[
                    "Thermal and optical verification",
                    "Auto-tracking and area surveillance",
                    "High-output illumination",
                    "Audio warnings and two-way speech",
                    "Live streaming to Command",
                    "Automated dock, charge and relaunch",
                ]}
                visual={<AerialCameraModes />}
            />

            <Tier
                eyebrow="Tier 03"
                title="The people who turn up"
                body="Verification only matters if something happens next. Aerionic passes the live picture to guards, K9 handlers and mobile units, keeps everyone on one channel, and records who did what and when."
                features={[
                    "K9 response for tracking and interdiction",
                    "Guard and mobile unit dispatch",
                    "Live aerial intelligence to responders",
                    "Communications hub for field teams",
                    "Procedure-driven escalation",
                    "Accountability and post-incident review",
                ]}
                visual={
                    <Shot
                        alt="A uniformed security officer on the ground at night with vehicles and cones behind"
                        ratio="4/3"
                    >
                        <ShotImage name="guard" />
                    </Shot>
                }
            />
        </>
    );
}
