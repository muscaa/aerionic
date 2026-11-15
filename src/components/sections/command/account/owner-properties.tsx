import { WarehouseIcon } from "lucide-react";

import type { Property } from "@type/command";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
    Item,
    ItemContent,
    ItemDescription,
    ItemGroup,
    ItemMedia,
    ItemTitle,
} from "@/components/ui/item";

export interface OwnerPropertiesProps {
    properties: readonly Property[];
    /** Incidents on record, keyed by property id. */
    incidentCounts: Readonly<Record<string, number>>;
}

export function OwnerProperties({ properties, incidentCounts }: OwnerPropertiesProps) {
    return (
        <Card size="sm">
            <CardHeader className="border-b border-border-soft">
                <CardTitle>Your properties</CardTitle>
            </CardHeader>
            <CardContent>
                <ItemGroup className="gap-0 has-data-[size=sm]:gap-0">
                    {properties.map((property) => {
                        const count = incidentCounts[property.id] ?? 0;
                        return (
                            <Item key={property.id} role="listitem" variant="list" size="sm" className="first:pt-0 last:pb-0">
                                <ItemMedia variant="icon">
                                    <WarehouseIcon />
                                </ItemMedia>
                                <ItemContent className="gap-2">
                                    <ItemTitle className="line-clamp-none">{property.name}</ItemTitle>
                                    <ItemDescription className="line-clamp-none">{property.address}</ItemDescription>
                                    <Badge variant="outline" className="mt-1">
                                        {count} {count === 1 ? "incident" : "incidents"}
                                    </Badge>
                                </ItemContent>
                            </Item>
                        );
                    })}
                </ItemGroup>
            </CardContent>
        </Card>
    );
}
