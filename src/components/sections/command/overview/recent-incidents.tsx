import { ArrowRightIcon } from "lucide-react";

import type { Incident } from "@type/command";
import { Link } from "@/components/link";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardHeader, CardTitle } from "@/components/ui/card";
import { IncidentTable } from "../shared";

export interface RecentIncidentsProps {
    incidents: readonly Incident[];
    /** Adds the property column, for views spanning several sites. */
    showProperty?: boolean;
}

export function RecentIncidents({ incidents, showProperty }: RecentIncidentsProps) {
    return (
        <Card size="sm" className="gap-0 pb-0">
            <CardHeader className="border-b border-border-soft">
                <CardTitle>Recent incidents</CardTitle>
                <CardAction>
                    <Button
                        variant="outline"
                        size="xs"
                        render={(
                            <Link to="/command/incidents">
                                View all
                                <ArrowRightIcon data-icon="inline-end" />
                            </Link>
                        )}
                    />
                </CardAction>
            </CardHeader>

            {/* line the first and last columns up with the card's own inset */}
            <IncidentTable
                incidents={incidents}
                showProperty={showProperty}
                className="[&_tr>*:first-child]:pl-(--card-spacing) [&_tr>*:last-child]:pr-(--card-spacing)"
            />
        </Card>
    );
}
