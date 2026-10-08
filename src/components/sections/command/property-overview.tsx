import type { Property } from "@type/command";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Shot } from "@/components/sections/shared";
import { SiteMap } from "./site-map";

/** The property's site plan. */
export function PropertyOverview({ property }: { property: Property }) {
    return (
        <Card size="sm" className="gap-0 pb-0">
            <CardHeader className="border-b border-border-soft">
                <CardTitle>{property.name}</CardTitle>
            </CardHeader>

            <Shot
                alt={`Site plan of ${property.name} showing the fence line and ${property.cameras.length} camera positions`}
                ratio="16/9"
                className="border-0 bg-background"
            >
                <SiteMap property={property} className="absolute inset-0" />
            </Shot>
        </Card>
    );
}
