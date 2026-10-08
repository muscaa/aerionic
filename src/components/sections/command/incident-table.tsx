import { ArrowRightIcon } from "lucide-react";

import { formatDate, formatTime } from "@shared/format";
import type { Incident } from "@type/command";
import { TextLink, TextP, TextSpan } from "@/components/typography";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { AerialBadge, OutcomeBadge } from "./status-badge";

export interface IncidentTableProps {
    incidents: readonly Incident[];
    /** Adds a property column, for owners with more than one site. */
    showProperty?: boolean;
    /** Shown in place of the table when there are no incidents. */
    empty?: React.ReactNode;
    className?: string;
}

/** Two-line cell: the value, then a muted mono detail under it. */
function Stacked({ value, detail }: { value: string; detail: string }) {
    return (
        <div className="grid gap-0.5">
            <span>{value}</span>
            <TextSpan variant="muted-soft" size="label" font="mono2">
                {detail}
            </TextSpan>
        </div>
    );
}

export function IncidentTable({ incidents, showProperty, empty, className }: IncidentTableProps) {
    if (!incidents.length) {
        return empty || (
            <TextP variant="muted" size="sm" className="px-5 py-10 text-center">
                No incidents recorded yet.
            </TextP>
        );
    }

    return (
        <Table className={className}>
            <TableHeader>
                <TableRow>
                    <TableHead>Reference</TableHead>
                    <TableHead>Date &amp; time</TableHead>
                    {showProperty && <TableHead>Property</TableHead>}
                    <TableHead>Zone / camera</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Outcome</TableHead>
                    <TableHead>Aerial</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {incidents.map((incident) => (
                    <TableRow key={incident.id}>
                        <TableCell>
                            {/* TODO: switch to a typed `to` once the incident page exists */}
                            <TextLink
                                href={`/command/incidents/${encodeURIComponent(incident.id)}`}
                                font="mono2"
                                className="inline-flex gap-2 tabular-nums"
                                aria-label={`View incident ${incident.id}`}
                            >
                                {incident.id}
                                <ArrowRightIcon data-icon="inline-end" className="size-3" />
                            </TextLink>
                        </TableCell>
                        <TableCell>
                            <Stacked value={formatDate(incident.at)} detail={formatTime(incident.at)} />
                        </TableCell>
                        {showProperty && <TableCell>{incident.propertyName}</TableCell>}
                        <TableCell>
                            <Stacked value={incident.zone} detail={incident.cameraId} />
                        </TableCell>
                        <TableCell className="min-w-28 whitespace-normal">{incident.type}</TableCell>
                        <TableCell>
                            <OutcomeBadge outcome={incident.outcome} />
                        </TableCell>
                        <TableCell>
                            <AerialBadge aerial={incident.aerial} />
                        </TableCell>
                    </TableRow>
                ))}
            </TableBody>
        </Table>
    );
}
