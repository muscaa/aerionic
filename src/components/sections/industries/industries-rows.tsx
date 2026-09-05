import {
    CarIcon,
    ConstructionIcon,
    FactoryIcon,
    HardHatIcon,
    HouseIcon,
    WarehouseIcon,
    type LucideIcon,
} from "lucide-react";

import { Section } from "@/components/section";
import { TextP } from "@/components/typography";
import { Badge } from "@/components/ui/badge";
import { NumberedRow, Shot, ShotImage } from "@/components/sections/shared";

interface Industry {
    icon: LucideIcon;
    title: string;
    body: string;
    coverage: string;
    shot: { name: string; alt: string };
    tags: readonly string[];
}

const INDUSTRIES: readonly Industry[] = [
    {
        icon: WarehouseIcon,
        title: "Logistics & warehouses",
        body: "Long fence lines, loading yards and trailers full of stock that can be gone in a single visit. Aerial patrols cover ground a guard can't, and confirm which dock door actually tripped.",
        coverage:
            "Scheduled overnight sweeps of yard and fence line, instant verification on dock and gate alarms, and evidence packaged for insurers and police.",
        shot: {
            name: "logistics",
            alt: "Aerial view of a large distribution park with warehouses, loading yards and parked trailers",
        },
        tags: ["Perimeter", "Trailer theft", "Yard sweeps", "Insurance evidence"],
    },
    {
        icon: CarIcon,
        title: "Vehicle compounds",
        body: "Thousands of vehicles across open hardstanding, with catalytic converters and keys as the target. Overhead thermal picks up movement between rows that ground cameras never see.",
        coverage:
            "Row-by-row thermal sweeps, immediate challenge over speaker, and tracking that follows an intruder to the fence line while units close in.",
        shot: {
            name: "cars",
            alt: "Thousands of new vehicles parked in tight rows across an open compound",
        },
        tags: ["Open storage", "Row coverage", "Live tracking", "Audio challenge"],
    },
    {
        icon: HardHatIcon,
        title: "Plant & equipment depots",
        body: "High-value machinery, fuel and metals stored in the open, often on the edge of town with a slow police response. Deterrence has to arrive before the flatbed does.",
        coverage:
            "Rapid launch on gate and fence alarms, spotlight and siren on arrival, and asset checks between incidents to confirm nothing has quietly moved.",
        shot: {
            name: "silos",
            alt: "Storage silos and processing plant inside a fenced industrial compound",
        },
        tags: ["Plant theft", "Fuel & metals", "Remote sites", "Asset checks"],
    },
    {
        icon: FactoryIcon,
        title: "Manufacturing & industrial",
        body: "Live process areas where safety, access control and continuity all sit on the same site. The aircraft does double duty: intrusion response, and a thermal look at plant nobody wants to climb.",
        coverage:
            "Restricted-area monitoring, thermal checks on tanks, stacks and switchgear, and a documented response chain for auditors.",
        shot: {
            name: "refinery",
            alt: "A large refinery lit up at night, with tanks, towers and pipework",
        },
        tags: ["Process safety", "Restricted areas", "Thermal checks", "Audit trail"],
    },
    {
        icon: ConstructionIcon,
        title: "Construction sites",
        body: "The layout changes every week, so fixed cameras are out of date almost immediately. Aerial coverage adapts to the site as it's built, with no new cabling.",
        coverage:
            "Coverage that follows the programme, out-of-hours intrusion response, and progress imagery the site team can use on Monday morning.",
        shot: {
            name: "construction",
            alt: "Aerial view of a large construction site with reinforcement cages, formwork and crews at work",
        },
        tags: [
            "Changing layouts",
            "Out of hours",
            "Progress imagery",
            "No fixed cabling",
        ],
    },
    {
        icon: HouseIcon,
        title: "Private estates & residential communities",
        body: "Discretion matters as much as coverage. Aerial verification stays out of the way until an alarm is raised, then confirms whether it's a fox or a person before anyone is woken.",
        coverage:
            "Quiet operation, tightly defined flight areas that respect neighbours' privacy, and escalation only when a person is confirmed on the grounds.",
        shot: {
            name: "estate",
            alt: "Aerial view of a residential estate bordering open fields, with a plot boundary marked",
        },
        tags: ["Discreet", "Privacy-bounded", "Alarm filtering", "Rapid escalation"],
    },
];

export function IndustriesRows() {
    return (
        <Section spacing="tight">
            <div className="border-t border-border-soft">
                {INDUSTRIES.map((industry, index) => (
                    <NumberedRow
                        key={industry.title}
                        index={index + 1}
                        icon={industry.icon}
                        title={industry.title}
                        body={industry.body}
                        media={
                            <Shot
                                alt={industry.shot.alt}
                            >
                                <ShotImage name={industry.shot.name} />
                            </Shot>
                        }
                        hideNumbers
                    >
                        <TextP variant="muted-soft" size="sm">
                            {industry.coverage}
                        </TextP>
                        <div className="flex flex-wrap gap-2">
                            {industry.tags.map((tag) => (
                                <Badge key={tag} variant="outline">
                                    {tag}
                                </Badge>
                            ))}
                        </div>
                    </NumberedRow>
                ))}
            </div>
        </Section>
    );
}
