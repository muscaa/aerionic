"use client";

import { useMemo, useState } from "react";
import { DownloadIcon, SearchIcon, SearchXIcon } from "lucide-react";

import { downloadFile } from "@client/download";
import {
    DEFAULT_INCIDENT_FILTERS,
    filterIncidents,
    hasIncidentFilters,
    incidentFiltersToSearchParams,
    incidentsToCsv,
} from "@shared/incidents";
import { toHref } from "@shared/routing";
import { cn } from "@shared/shadcn/utils";
import {
    INCIDENT_PERIODS,
    OUTCOMES,
    type Incident,
    type IncidentFilters,
    type IncidentPeriod,
    type Outcome,
} from "@type/command";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
    Empty,
    EmptyDescription,
    EmptyHeader,
    EmptyMedia,
    EmptyTitle,
} from "@/components/ui/empty";
import { Field, FieldLabel } from "@/components/ui/field";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { IncidentTable } from "../shared";

const OUTCOME_ITEMS = [
    { value: "all", label: "All outcomes" },
    ...OUTCOMES.map((outcome) => ({ value: outcome, label: outcome })),
] as const satisfies readonly { value: Outcome | "all"; label: string }[];

const PERIOD_ITEMS = INCIDENT_PERIODS.map(({ value, label }) => ({ value, label }));

/** The trigger lays its value out as flex, which can't ellipsize bare text. */
function TruncatedLabel({ items, value }: { items: readonly { value: string; label: string }[]; value: string }) {
    return <span className="truncate">{items.find((item) => item.value === value)?.label}</span>;
}

export interface IncidentBrowserProps {
    incidents: readonly Incident[];
    /** From the URL, so a refresh or a trip back from an incident keeps them. */
    initialFilters: IncidentFilters;
    /** Used to name the export, e.g. `P-ARD`, or `all-sites`. */
    exportName: string;
    /** More than one adds a site filter and column, for views across the workspace. */
    sites?: readonly { id: string; name: string }[];
}

/**
 * The searchable incidents list. Filtering runs in the browser over the
 * property's full record, and each change is mirrored into the URL without a
 * navigation.
 */
export function IncidentBrowser({ incidents, initialFilters, exportName, sites = [] }: IncidentBrowserProps) {
    const multi = sites.length > 1;
    const siteItems = [{ value: "all", label: "All sites" }, ...sites.map((s) => ({ value: s.id, label: s.name }))];
    const [filters, setFilters] = useState(initialFilters);
    const [now] = useState(() => Date.now());

    const results = useMemo(
        () => filterIncidents(incidents, filters, now),
        [incidents, filters, now]
    );
    const filtered = hasIncidentFilters(filters);

    function update(next: Partial<IncidentFilters>) {
        const merged = { ...filters, ...next };
        setFilters(merged);
        window.history.replaceState(
            null,
            "",
            toHref("/command/incidents", incidentFiltersToSearchParams(merged))
        );
    }

    function exportCsv() {
        downloadFile(`aerionic-${exportName.toLowerCase()}-incidents.csv`, incidentsToCsv(results));
    }

    return (
        <Card size="sm" className="gap-0 pb-0">
            <CardHeader className="border-b border-border-soft">
                <CardTitle>
                    {results.length} {results.length === 1 ? "incident" : "incidents"}
                </CardTitle>
                <CardDescription>
                    {filtered ? `Filtered from ${incidents.length} on record.` : "Newest first."}
                </CardDescription>
                <CardAction>
                    <Button variant="outline" size="xs" disabled={!results.length} onClick={exportCsv}>
                        <DownloadIcon data-icon="inline-start" />
                        Export CSV
                    </Button>
                </CardAction>
            </CardHeader>

            <div
                role="search"
                className={cn(
                    "grid grid-cols-2 items-end gap-4 border-b border-border-soft px-(--card-spacing) py-5",
                    multi
                        ? "xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_auto]"
                        : "xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_minmax(0,1fr)_auto]"
                )}
            >
                <Field className="col-span-2 xl:col-span-1">
                    <FieldLabel htmlFor="incident-search">Search</FieldLabel>
                    <InputGroup>
                        <InputGroupAddon>
                            <SearchIcon />
                        </InputGroupAddon>
                        <InputGroupInput
                            id="incident-search"
                            type="search"
                            placeholder="Reference, zone, type…"
                            autoComplete="off"
                            value={filters.query}
                            onChange={(e) => update({ query: e.target.value })}
                        />
                    </InputGroup>
                </Field>

                {multi && (
                    <Field className="col-span-2 xl:col-span-1">
                        <FieldLabel htmlFor="incident-site">Site</FieldLabel>
                        <Select
                            items={siteItems}
                            value={filters.site}
                            onValueChange={(value) => update({ site: String(value ?? "all") })}
                        >
                            <SelectTrigger id="incident-site">
                                <SelectValue>
                                    {(value: string) => <TruncatedLabel items={siteItems} value={value} />}
                                </SelectValue>
                            </SelectTrigger>
                            <SelectContent>
                                {siteItems.map((item) => (
                                    <SelectItem key={item.value} value={item.value}>
                                        {item.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </Field>
                )}

                <Field>
                    <FieldLabel htmlFor="incident-outcome">Outcome</FieldLabel>
                    <Select
                        items={OUTCOME_ITEMS}
                        value={filters.outcome}
                        onValueChange={(value) => update({ outcome: (value ?? "all") as Outcome | "all" })}
                    >
                        <SelectTrigger id="incident-outcome">
                            <SelectValue>
                                {(value: string) => <TruncatedLabel items={OUTCOME_ITEMS} value={value} />}
                            </SelectValue>
                        </SelectTrigger>
                        <SelectContent>
                            {OUTCOME_ITEMS.map((item) => (
                                <SelectItem key={item.value} value={item.value}>
                                    {item.label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </Field>

                <Field>
                    <FieldLabel htmlFor="incident-period">Period</FieldLabel>
                    <Select
                        items={PERIOD_ITEMS}
                        value={filters.period}
                        onValueChange={(value) => update({ period: (value ?? "all") as IncidentPeriod })}
                    >
                        <SelectTrigger id="incident-period">
                            <SelectValue>
                                {(value: string) => <TruncatedLabel items={PERIOD_ITEMS} value={value} />}
                            </SelectValue>
                        </SelectTrigger>
                        <SelectContent>
                            {PERIOD_ITEMS.map((item) => (
                                <SelectItem key={item.value} value={item.value}>
                                    {item.label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </Field>

                <Button
                    variant="outline"
                    disabled={!filtered}
                    onClick={() => update(DEFAULT_INCIDENT_FILTERS)}
                    className="col-span-2 xl:col-span-1"
                >
                    Clear
                </Button>
            </div>

            <IncidentTable
                incidents={results}
                showProperty={multi}
                className="[&_tr>*:first-child]:pl-(--card-spacing) [&_tr>*:last-child]:pr-(--card-spacing)"
                // unfiltered and empty means nothing is on record; the table says so itself
                empty={filtered && (
                    <Empty>
                        <EmptyHeader>
                            <EmptyMedia variant="icon">
                                <SearchXIcon />
                            </EmptyMedia>
                            <EmptyTitle>No incidents match these filters</EmptyTitle>
                            <EmptyDescription>
                                Try a different search, or widen the outcome and period.
                            </EmptyDescription>
                        </EmptyHeader>
                        <Button variant="outline" size="sm" onClick={() => update(DEFAULT_INCIDENT_FILTERS)}>
                            Clear filters
                        </Button>
                    </Empty>
                )}
            />
        </Card>
    );
}
