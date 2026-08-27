import { BuildingIcon, CarIcon, HouseIcon, WarehouseIcon } from "lucide-react";

import { Section } from "@/components/section";
import { TextP, TextSpan } from "@/components/typography";
import { QuietGrid, type QuietGridItem } from "@/components/sections/shared";

const ENVIRONMENTS: readonly QuietGridItem[] = [
    {
        icon: WarehouseIcon,
        title: "Logistics & warehouses",
        detail: "Large perimeters, yard areas and distributed infrastructure.",
    },
    {
        icon: BuildingIcon,
        title: "Industrial & plants",
        detail: "Assets, people and operations in complex live environments.",
    },
    {
        icon: CarIcon,
        title: "Vehicle compounds",
        detail: "Vehicle storage, transport yards and fleet deployments.",
    },
    {
        icon: HouseIcon,
        title: "Private estates",
        detail: "Discreet protection for private property and confidential sites.",
    },
];

export function PartnersOpportunity() {
    return (
        <Section spacing="half" className="grid gap-11">
            <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,42ch)] lg:items-end lg:gap-20">
                <div className="grid gap-5">
                    <TextSpan variant="eyebrow" size="eyebrow" font="mono1">
                        Commercial opportunity
                    </TextSpan>
                    <TextP size="h2" font="heading1">
                        One model,
                        <br />
                        many site types.
                    </TextP>
                </div>
                <TextP variant="muted">
                    Our deployments scale across high-value commercial environments — from
                    logistics hubs and industrial complexes to vehicle compounds and
                    private estates — with the security posture tuned to each site&apos;s
                    risk profile.
                </TextP>
            </div>
            <QuietGrid items={ENVIRONMENTS} />
        </Section>
    );
}
