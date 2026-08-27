import {
    CarIcon,
    ConstructionIcon,
    FactoryIcon,
    HardHatIcon,
    HouseIcon,
    WarehouseIcon,
    type LucideIcon,
} from "lucide-react";

import { Link } from "@/components/link";
import { Section } from "@/components/section";
import { Badge } from "@/components/ui/badge";
import { SectionHeading } from "@/components/sections/shared";

const SITE_TYPES: readonly { icon: LucideIcon; label: string }[] = [
    { icon: WarehouseIcon, label: "Logistics & warehouses" },
    { icon: CarIcon, label: "Vehicle compounds" },
    { icon: HardHatIcon, label: "Plant & equipment depots" },
    { icon: FactoryIcon, label: "Manufacturing & industrial" },
    { icon: ConstructionIcon, label: "Construction sites" },
    { icon: HouseIcon, label: "Private estates" },
];

export function HomeIndustries() {
    return (
        <Section spacing="half" className="grid gap-11">
            <SectionHeading
                eyebrow="Where we operate"
                title={
                    <>
                        Built for large, awkward,
                        <br />
                        hard-to-patrol sites.
                    </>
                }
            />
            <div className="flex flex-wrap gap-2.5">
                {SITE_TYPES.map(({ icon: Icon, label }) => (
                    <Badge
                        key={label}
                        variant="chip"
                        render={<Link to="/industries" />}
                    >
                        <Icon />
                        {label}
                    </Badge>
                ))}
            </div>
        </Section>
    );
}
