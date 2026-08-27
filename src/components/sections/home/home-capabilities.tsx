import { BoxesIcon, FlameIcon, MapIcon, ScanEyeIcon } from "lucide-react";

import { Section } from "@/components/section";
import { TextP, TextSpan } from "@/components/typography";
import { QuietGrid, type QuietGridItem } from "@/components/sections/shared";

const CAPABILITIES: readonly QuietGridItem[] = [
    {
        icon: FlameIcon,
        title: "Thermal & fire assessment",
        detail: "Find heat anomalies and developing fire risk before they spread.",
    },
    {
        icon: MapIcon,
        title: "Site mapping",
        detail:
            "High-resolution maps and 3D models for planning and change tracking.",
    },
    {
        icon: ScanEyeIcon,
        title: "Visual inspection",
        detail: "Inspect roofs, stacks and structures without lifts or scaffolding.",
    },
    {
        icon: BoxesIcon,
        title: "Asset monitoring",
        detail: "Track stock, plant and yard activity on a scheduled sweep.",
    },
];

export function HomeCapabilities() {
    return (
        <Section spacing="half" className="grid gap-11">
            <div className="grid max-w-[70ch] gap-5">
                <TextSpan variant="eyebrow-plain" size="eyebrow" font="mono1">
                    Same aircraft, more value
                </TextSpan>
                <TextP size="h3" font="heading2" className="max-w-[52ch]">
                    The hardware you install for security doesn&apos;t have to sit idle
                    between alarms.
                </TextP>
            </div>
            <QuietGrid items={CAPABILITIES} />
        </Section>
    );
}
