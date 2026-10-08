import { CctvIcon } from "lucide-react";

import type { Property } from "@type/command";
import { Badge } from "@/components/ui/badge";
import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
    Item,
    ItemActions,
    ItemContent,
    ItemDescription,
    ItemGroup,
    ItemMedia,
    ItemTitle,
} from "@/components/ui/item";
import { OnlineBadge } from "./status-badge";

export function PropertyCameras({ property }: { property: Property }) {
    const { cameras } = property;
    const online = cameras.filter((c) => c.online).length;

    return (
        <Card size="sm">
            <CardHeader className="border-b border-border-soft">
                <CardTitle>Cameras</CardTitle>
                <CardAction>
                    <Badge variant="outline">
                        {online} of {cameras.length} online
                    </Badge>
                </CardAction>
            </CardHeader>
            <CardContent>
                <ItemGroup className="gap-0 has-data-[size=sm]:gap-0">
                    {cameras.map((camera) => (
                        <Item key={camera.id} role="listitem" variant="list" size="sm" className="first:pt-0 last:pb-0">
                            <ItemMedia variant="icon">
                                <CctvIcon />
                            </ItemMedia>
                            <ItemContent>
                                <ItemTitle>{camera.zone}</ItemTitle>
                                <ItemDescription>{camera.id}</ItemDescription>
                            </ItemContent>
                            <ItemActions>
                                <OnlineBadge online={camera.online} />
                            </ItemActions>
                        </Item>
                    ))}
                </ItemGroup>
            </CardContent>
        </Card>
    );
}
