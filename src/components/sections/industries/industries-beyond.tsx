import { BoxesIcon, FlameIcon, MapIcon, ScanEyeIcon } from "lucide-react";

import { Section } from "@/components/section";
import { TextP } from "@/components/typography";
import { QuietGrid, SectionHeading, type QuietGridItem } from "@/components/sections/shared";

const CAPABILITIES: readonly QuietGridItem[] = [
    {
        icon: FlameIcon,
        title: "Thermal & fire assessment",
        detail: "Detect heat anomalies and early fire risk on tanks, stock and plant.",
    },
    {
        icon: MapIcon,
        title: "Site mapping",
        detail: "Orthomosaics and 3D models for planning, volumes and change tracking.",
    },
    {
        icon: ScanEyeIcon,
        title: "Visual inspection",
        detail:
            "Close-up inspection of structures and equipment without working at height.",
    },
    {
        icon: BoxesIcon,
        title: "Asset monitoring",
        detail: "Persistent oversight of stock levels, yard use and site activity.",
    },
];

export function IndustriesBeyond() {
    return (
        <Section spacing="half" className="grid gap-11">
            <SectionHeading
                plain
                eyebrow="Beyond security"
                title={
                    <>
                        The same aircraft,
                        <br />
                        earning its keep.
                    </>
                }
            >
                <TextP variant="muted" className="max-w-[56ch]">
                    Between alarms the drone does survey and inspection work that would
                    otherwise be a separate contractor, a scaffold or a road closure.
                </TextP>
            </SectionHeading>
            <QuietGrid items={CAPABILITIES} />
        </Section>
    );
}
