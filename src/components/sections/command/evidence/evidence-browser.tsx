"use client";

import { useState } from "react";
import { DroneIcon, FileDownIcon, FileTextIcon, SearchIcon, SearchXIcon, VideoIcon } from "lucide-react";

import { downloadFile } from "@client/download";
import { formatDate } from "@shared/format";
import { incidentEvidencePack } from "@shared/incidents";
import type { Evidence, Incident, Property } from "@type/command";
import { TextLink, TextSpan } from "@/components/typography";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Field, FieldLabel } from "@/components/ui/field";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";

const DAY = 86_400_000;

const ICONS = {
    video: VideoIcon,
    drone: DroneIcon,
    file: FileTextIcon,
} as const satisfies Record<Evidence["kind"], unknown>;

export interface EvidenceBrowserProps {
    incidents: readonly Incident[];
    /** The properties the incidents belong to; more than one adds a site column and filter. */
    sites: readonly Pick<Property, "id" | "name" | "retentionDays">[];
}

/** Every incident's retained files, with a downloadable evidence pack per incident. */
export function EvidenceBrowser({ incidents, sites }: EvidenceBrowserProps) {
    const [query, setQuery] = useState("");
    const [site, setSite] = useState("all");
    const multi = sites.length > 1;
    const retention = new Map(sites.map((s) => [s.id, s.retentionDays]));

    const q = query.trim().toLowerCase();
    const rows = incidents.filter((incident) => {
        if (site !== "all" && incident.propertyId !== site) return false;
        if (!q) return true;
        return [incident.id, incident.propertyName, incident.zone, ...incident.evidence.map((e) => e.name)]
            .join(" ").toLowerCase().includes(q);
    });
    const files = rows.reduce((sum, i) => sum + i.evidence.length, 0);
    const siteItems = [{ value: "all", label: "All sites" }, ...sites.map((s) => ({ value: s.id, label: s.name }))];

    return (
        <Card size="sm" className="gap-0 pb-0">
            <CardHeader className="border-b border-border-soft">
                <CardTitle>Evidence</CardTitle>
                <CardDescription>
                    {files} {files === 1 ? "file" : "files"} across {rows.length} {rows.length === 1 ? "incident" : "incidents"}
                </CardDescription>
            </CardHeader>

            <div role="search" className="grid items-end gap-4 border-b border-border-soft px-(--card-spacing) py-5 md:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
                <Field>
                    <FieldLabel htmlFor="evidence-search">Search</FieldLabel>
                    <InputGroup>
                        <InputGroupAddon>
                            <SearchIcon />
                        </InputGroupAddon>
                        <InputGroupInput
                            id="evidence-search"
                            type="search"
                            placeholder="Reference, zone or file name…"
                            autoComplete="off"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                        />
                    </InputGroup>
                </Field>
                {multi && (
                    <Field>
                        <FieldLabel htmlFor="evidence-site">Site</FieldLabel>
                        <Select items={siteItems} value={site} onValueChange={(v) => setSite(String(v ?? "all"))}>
                            <SelectTrigger id="evidence-site">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                {siteItems.map((s) => (
                                    <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </Field>
                )}
            </div>

            {rows.length ? (
                <Table className="[&_tr>*:first-child]:pl-(--card-spacing) [&_tr>*:last-child]:pr-(--card-spacing)">
                    <TableHeader>
                        <TableRow>
                            <TableHead>Reference</TableHead>
                            {multi && <TableHead>Site</TableHead>}
                            <TableHead>Files</TableHead>
                            <TableHead>Retained until</TableHead>
                            <TableHead>
                                <span className="sr-only">Evidence pack</span>
                            </TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {rows.map((incident) => (
                            <TableRow key={incident.id} className="align-top">
                                <TableCell className="align-top">
                                    <div className="grid gap-0.5">
                                        <TextLink
                                            to={`/command/incidents/${encodeURIComponent(incident.id)}`}
                                            font="mono2"
                                            className="tabular-nums"
                                        >
                                            {incident.id}
                                        </TextLink>
                                        <TextSpan variant="muted-soft" size="label" font="mono2">
                                            {formatDate(incident.at)}
                                        </TextSpan>
                                    </div>
                                </TableCell>
                                {multi && <TableCell className="align-top">{incident.propertyName}</TableCell>}
                                <TableCell className="align-top">
                                    <ul className="grid gap-1.5">
                                        {incident.evidence.map((file) => {
                                            const Icon = ICONS[file.kind];
                                            return (
                                                <li key={file.name} className="flex items-center gap-2.5">
                                                    <Icon className="size-3.5 shrink-0 text-primary" />
                                                    <span className="font-mono text-sm">{file.name}</span>
                                                    <TextSpan variant="muted-soft" size="label" font="mono1">
                                                        {file.label} · {file.size}
                                                    </TextSpan>
                                                </li>
                                            );
                                        })}
                                    </ul>
                                </TableCell>
                                <TableCell className="align-top font-mono text-sm">
                                    {formatDate(incident.at + (retention.get(incident.propertyId) ?? 30) * DAY)}
                                </TableCell>
                                <TableCell className="text-right align-top">
                                    <Button
                                        variant="outline"
                                        size="xs"
                                        onClick={() => downloadFile(
                                            `${incident.id.toLowerCase()}-evidence-pack.txt`,
                                            incidentEvidencePack(incident),
                                            "text/plain;charset=utf-8"
                                        )}
                                    >
                                        <FileDownIcon data-icon="inline-start" />
                                        Evidence pack
                                    </Button>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            ) : (
                <Empty>
                    <EmptyHeader>
                        <EmptyMedia variant="icon">
                            <SearchXIcon />
                        </EmptyMedia>
                        <EmptyTitle>No evidence matches</EmptyTitle>
                        <EmptyDescription>Try a different search or site.</EmptyDescription>
                    </EmptyHeader>
                </Empty>
            )}
        </Card>
    );
}
