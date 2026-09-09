import {
    CameraIcon,
    DogIcon,
    HeadsetIcon,
    PlaneIcon,
    RadioTowerIcon,
    type LucideIcon,
} from "lucide-react";

import { Section } from "@/components/section";
import { TextSpan } from "@/components/typography";
import {
    FeatureList,
    NumberedRow,
    SectionHeading,
    Shot,
    ShotImage,
} from "@/components/sections/shared";

interface PartnerCategory {
    icon: LucideIcon;
    title: string;
    body: string;
    criteria: readonly string[];
    shot: { name: string; alt: string };
}

const CATEGORIES: readonly PartnerCategory[] = [
    {
        icon: PlaneIcon,
        title: "Aircraft & dock OEMs / resellers",
        shot: {
            name: "drones",
            alt: "Two security drones flying beside fixed CCTV cameras over a perimeter fence",
        },
        body: "Advanced UAS platforms and automated docking that can hold a persistent, remotely operated posture on a customer site, week after week.",
        criteria: [
            "Enterprise-grade airframes",
            "Automated docking and charging",
            "Open integration and API access",
            "Global support and spares",
        ],
    },
    {
        icon: RadioTowerIcon,
        title: "UAS flight operators",
        shot: {
            name: "crew",
            alt: "Operators at workstations in a 24/7 control room",
        },
        body: "Licensed operators who can hold 24/7 remote flight operations and execute missions to a standard our customers can audit.",
        criteria: [
            "BVLOS and night operations",
            "Control room capability",
            "Safety, compliance and risk management",
            "Scalable roster and shift coverage",
        ],
    },
    {
        icon: CameraIcon,
        title: "Tracking, onboard AI & evidence capture",
        shot: {
            name: "thermal",
            alt: "Thermal camera footage from a drone showing a vehicle with on-screen telemetry",
        },
        body: "Specialist payloads that let an aircraft confirm an incident, warn the people causing it, and capture evidence that stands up later.",
        criteria: [
            "EO/IR, low-light & thermal imaging",
            "High-intensity spotlight & strobe systems",
            "Loudspeaker, siren & two-way audio",
            "Tracking, onboard AI & evidence capture",
        ],
    },
    {
        icon: HeadsetIcon,
        title: "Monitoring & ARC partners",
        shot: {
            name: "ops",
            alt: "A monitoring operator watching a wall of live camera feeds",
        },
        body: "Professional alarm receiving centres and monitoring providers to handle triage, verification and escalation around the clock.",
        criteria: [
            "ARC monitoring and incident management",
            "Alarm triage and verification",
            "Response coordination and escalation",
            "24/7/365 operational coverage",
        ],
    },
    {
        icon: DogIcon,
        title: "K9 & mobile response partners",
        shot: {
            name: "k9",
            alt: "Two working security dogs with their handlers",
        },
        body: "Rapid-deployment teams who arrive on the ground when deterrence isn't enough, guided by live intelligence from overhead.",
        criteria: [
            "Trained K9 and handler capability",
            "Licensed response teams",
            "Rapid mobilisation capacity",
            "Geographic coverage and availability",
        ],
    },
];

export function PartnersCategories() {
    return (
        <Section spacing="tight" className="grid gap-11">
            <SectionHeading plain eyebrow="Partner categories" />
            <div className="border-t border-border-soft">
                {CATEGORIES.map((category, index) => (
                    <NumberedRow
                        key={category.title}
                        index={index + 1}
                        icon={category.icon}
                        title={category.title}
                        body={category.body}
                        media={
                            <Shot alt={category.shot.alt}>
                                <ShotImage name={category.shot.name} />
                            </Shot>
                        }
                        hideNumbers
                    >
                        <TextSpan variant="muted-soft" size="label" font="mono1">
                            What we look for
                        </TextSpan>
                        <FeatureList items={category.criteria} columns={1} />
                    </NumberedRow>
                ))}
            </div>
        </Section>
    );
}
