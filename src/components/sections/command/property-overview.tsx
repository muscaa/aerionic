import type { Property } from "@type/command";
import { TextSpan } from "@/components/typography";
import { Badge } from "@/components/ui/badge";
import { Card, CardAction, CardHeader, CardTitle } from "@/components/ui/card";
import { Shot } from "@/components/sections/shared";
import { SiteMap } from "./site-map";
import { StatusDot } from "./status-badge";

/** The property's site plan under a live monitoring status. */
export function PropertyOverview({ property }: { property: Property }) {
    return (
        <Card size="sm" className="gap-0 pb-0">
            <CardHeader className="border-b border-border-soft">
                <CardTitle>{property.name}</CardTitle>
                <CardAction>
                    <Badge variant="success" className="px-2.5 py-1.5">
                        <StatusDot />
                        <span>
                            Protected
                            <span className="max-sm:hidden"> · monitoring active</span>
                        </span>
                    </Badge>
                </CardAction>
            </CardHeader>

            <div className="relative">
                <Shot
                    alt={`Site plan of ${property.name} showing the fence line and ${property.cameras.length} camera positions`}
                    ratio="16/9"
                    className="border-0 bg-background"
                >
                    <SiteMap property={property} className="absolute inset-0" />
                </Shot>

                {/* overlaid on the plan from `sm` up; below that it would hide most of it */}
                <div className="grid gap-1.5 border-t border-border-soft px-(--card-spacing) py-4 sm:absolute sm:bottom-4 sm:left-4 sm:z-30 sm:max-w-[calc(100%-2rem)] sm:border sm:border-border sm:bg-background/80 sm:px-4 sm:py-3 sm:supports-backdrop-filter:backdrop-blur-md">
                    <span className="font-heading text-h4 text-foreground">{property.name}</span>
                    <TextSpan variant="muted" size="label" font="mono1">
                        {property.kind} · {property.address}
                    </TextSpan>
                </div>
            </div>
        </Card>
    );
}
