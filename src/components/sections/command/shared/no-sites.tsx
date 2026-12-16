import { BuildingIcon } from "lucide-react";

import { Card } from "@/components/ui/card";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";

export interface NoSitesProps {
    title?: string;
    description: string;
    /** e.g. the admin's "Add site" button */
    action?: React.ReactNode;
}

/** What a page shows while there's no site for it to be about. */
export function NoSites({ title = "No sites yet", description, action }: NoSitesProps) {
    return (
        <Card size="sm">
            <Empty>
                <EmptyHeader>
                    <EmptyMedia variant="icon">
                        <BuildingIcon />
                    </EmptyMedia>
                    <EmptyTitle>{title}</EmptyTitle>
                    <EmptyDescription>{description}</EmptyDescription>
                </EmptyHeader>
                {action && <EmptyContent>{action}</EmptyContent>}
            </Empty>
        </Card>
    );
}
