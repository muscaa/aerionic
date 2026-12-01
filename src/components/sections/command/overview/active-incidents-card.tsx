import { ArrowRightIcon, ShieldCheckIcon } from "lucide-react";

import type { LiveIncident } from "@type/command";
import { Link } from "@/components/link";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { LiveIncidentList } from "../shared";

export interface ActiveIncidentsCardProps {
    incidents: readonly LiveIncident[];
    now: number;
    /** Shown in the empty state, e.g. a button to open a test incident. */
    actions?: React.ReactNode;
}

export function ActiveIncidentsCard({ incidents, now, actions }: ActiveIncidentsCardProps) {
    return (
        <Card size="sm">
            <CardHeader className="border-b border-border-soft">
                <CardTitle>Active incidents</CardTitle>
                <CardAction>
                    <Button
                        variant="outline"
                        size="xs"
                        render={(
                            <Link to="/command/active">
                                Console
                                <ArrowRightIcon data-icon="inline-end" />
                            </Link>
                        )}
                    />
                </CardAction>
            </CardHeader>
            <CardContent>
                {incidents.length ? (
                    <LiveIncidentList incidents={incidents} now={now} />
                ) : (
                    <Empty className="p-6">
                        <EmptyHeader>
                            <EmptyMedia variant="icon">
                                <ShieldCheckIcon />
                            </EmptyMedia>
                            <EmptyTitle>No active incidents</EmptyTitle>
                            <EmptyDescription>Every site is quiet. New alarms open here.</EmptyDescription>
                        </EmptyHeader>
                        {actions}
                    </Empty>
                )}
            </CardContent>
        </Card>
    );
}
