import { ArrowRightIcon } from "lucide-react";

import type { Incident } from "@type/command";
import { Link } from "@/components/link";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardHeader, CardTitle } from "@/components/ui/card";
import { IncidentTable } from "./incident-table";

export function RecentIncidents({ incidents }: { incidents: readonly Incident[] }) {
    return (
        <Card size="sm" className="gap-0 pb-0">
            <CardHeader className="border-b border-border-soft">
                <CardTitle>Recent incidents</CardTitle>
                <CardAction>
                    {/* TODO: switch to a typed `to` once the incidents page exists */}
                    <Button
                        variant="outline"
                        size="xs"
                        render={(
                            <Link href="/command/incidents">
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
                className="[&_tr>*:first-child]:pl-(--card-spacing) [&_tr>*:last-child]:pr-(--card-spacing)"
            />
        </Card>
    );
}
