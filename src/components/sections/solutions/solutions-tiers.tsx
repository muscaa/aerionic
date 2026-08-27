import { cn } from "@shared/shadcn/utils";
import { Section } from "@/components/section";
import { TextH2, TextP, TextSpan } from "@/components/typography";
import { FeatureList, Plate } from "@/components/sections/shared";
import { AerialCameraModes } from "./aerial-camera-modes";
import { CommandFlow, CoordinatedResponse } from "./solutions-diagrams";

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
                title="Aerionic Command"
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
                    <Plate
                        diagram={<CommandFlow />}
                        // caption="Cameras, alarms and sensors into one screen, written to the evidence store"
                    />
                }
            />

            <Tier
                flip
                eyebrow="Tier 02"
                title="Integrated aerial response"
                body="An aircraft leaves the dock the moment an alarm is raised and flies the point autonomously. The operator gets thermal and optical confirmation overhead in under a minute — and can speak, light and track from the same screen."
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
                title="Coordinated ground response"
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
                    <Plate
                        diagram={<CoordinatedResponse />}
                        // caption="Four ground units held at their posts around a confirmed threat"
                    />
                }
            />
        </>
    );
}
