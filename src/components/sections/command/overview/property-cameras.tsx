import { CctvIcon } from "lucide-react";

import type { Property } from "@type/command";
import { TextP } from "@/components/typography";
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
import { CameraLiveDialog } from "../cameras";
import { CameraStateBadge } from "../shared";

/** A site's cameras, each with its state and a live view. */
export function PropertyCameras({ property }: { property: Property }) {
    const { cameras } = property;

    return (
        <Card size="sm">
            <CardHeader className="border-b border-border-soft">
                <CardTitle>Cameras</CardTitle>
            </CardHeader>
            <CardContent>
                {cameras.length ? (
                    <ItemGroup className="gap-0 has-data-[size=sm]:gap-0">
                        {cameras.map((camera) => (
                            <Item key={camera.id} role="listitem" variant="list" size="sm" className="first:pt-0 last:pb-0">
                                <ItemMedia variant="icon">
                                    <CctvIcon />
                                </ItemMedia>
                                <ItemContent>
                                    <ItemTitle>{camera.zone}</ItemTitle>
                                    <ItemDescription>{[camera.code, camera.model].filter(Boolean).join(" · ")}</ItemDescription>
                                </ItemContent>
                                <ItemActions className="gap-1">
                                    <CameraStateBadge state={camera.state} />
                                    <CameraLiveDialog camera={camera} siteName={property.name} />
                                </ItemActions>
                            </Item>
                        ))}
                    </ItemGroup>
                ) : (
                    <TextP variant="muted" size="sm">No cameras connected yet.</TextP>
                )}
            </CardContent>
        </Card>
    );
}
