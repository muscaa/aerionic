import { ArrowRightIcon } from "lucide-react";

import type { Property } from "@type/command";
import { Link } from "@/components/link";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
    Item,
    ItemActions,
    ItemContent,
    ItemDescription,
    ItemGroup,
    ItemTitle,
} from "@/components/ui/item";
import { SiteStatusBadge } from "../shared";

export interface SiteStatusListProps {
    sites: readonly Property[];
    /** Ids of sites with an incident open right now. */
    liveSiteIds: ReadonlySet<string>;
}

/** Every site at a glance: status and how many cameras are up. */
export function SiteStatusList({ sites, liveSiteIds }: SiteStatusListProps) {
    return (
        <Card size="sm">
            <CardHeader className="border-b border-border-soft">
                <CardTitle>Sites</CardTitle>
                <CardAction>
                    <Button
                        variant="outline"
                        size="xs"
                        render={(
                            <Link to="/command/sites">
                                All sites
                                <ArrowRightIcon data-icon="inline-end" />
                            </Link>
                        )}
                    />
                </CardAction>
            </CardHeader>
            <CardContent>
                <ItemGroup className="gap-0 has-data-[size=sm]:gap-0">
                    {sites.map((site) => {
                        const online = site.cameras.filter((c) => c.state === "Online").length;
                        return (
                            <Item
                                key={site.id}
                                role="listitem"
                                variant="list"
                                size="sm"
                                className="first:pt-0 last:pb-0"
                                render={<Link to={`/command/sites/${site.code}`} />}
                            >
                                <ItemContent>
                                    <ItemTitle>{site.name}</ItemTitle>
                                    <ItemDescription>
                                        {online} / {site.cameras.length} cameras online · {site.supervision ?? "Supervision not set"}
                                    </ItemDescription>
                                </ItemContent>
                                <ItemActions>
                                    <SiteStatusBadge status={site.status} live={liveSiteIds.has(site.id)} />
                                </ItemActions>
                            </Item>
                        );
                    })}
                </ItemGroup>
            </CardContent>
        </Card>
    );
}
