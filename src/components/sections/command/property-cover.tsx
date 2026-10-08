import type { Property } from "@type/command";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DescriptionList } from "@/components/sections/shared";

export function PropertyCover({ property }: { property: Property }) {
    return (
        <Card size="sm">
            <CardHeader className="border-b border-border-soft">
                <CardTitle>Your cover</CardTitle>
            </CardHeader>
            <CardContent>
                <DescriptionList
                    items={[
                        { term: "Property", detail: <span className="font-mono">{property.id}</span> },
                        { term: "Type", detail: property.kind },
                        { term: "Monitoring", detail: "24 / 7" },
                        { term: "Footage kept", detail: `${property.retentionDays} days` },
                        { term: "Customer since", detail: property.customerSince },
                    ]}
                />
            </CardContent>
        </Card>
    );
}
