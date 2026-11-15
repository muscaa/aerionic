import { CctvIcon } from "lucide-react";

import type { Property } from "@type/command";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
    Item,
    ItemActions,
    ItemContent,
    ItemDescription,
    ItemGroup,
    ItemMedia,
    ItemTitle,
} from "@/components/ui/item";
import { CameraStateBadge } from "../shared";

export function PropertyCameras({ property }: { property: Property }) {
    const { cameras } = property;

    return (
        <Card size="sm">
            <CardHeader className="border-b border-border-soft">
                <CardTitle>Cameras</CardTitle>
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
                                <ItemDescription>{camera.id} · {camera.model}</ItemDescription>
                            </ItemContent>
                            <ItemActions>
                                <CameraStateBadge state={camera.state} />
                            </ItemActions>
                        </Item>
                    ))}
                </ItemGroup>
            </CardContent>
        </Card>
    );
}
