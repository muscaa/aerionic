"use client";

import { useState } from "react";
import { CctvIcon, SearchIcon, SearchXIcon } from "lucide-react";

import { cn } from "@shared/shadcn/utils";
import type { Property, SiteStatus } from "@type/command";
import { Link } from "@/components/link";
import { TextSpan } from "@/components/typography";
import { Card, cardVariants } from "@/components/ui/card";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Shot } from "@/components/sections/shared";
import { SiteMap } from "../overview/site-map";
import { SiteStatusBadge } from "../shared";

type Filter = "all" | "live" | SiteStatus;

const FILTERS: { value: Filter; label: string }[] = [
    { value: "all", label: "All sites" },
    { value: "live", label: "Active incident" },
    { value: "monitoring", label: "Monitoring" },
    { value: "attention", label: "Needs attention" },
    { value: "paused", label: "Intake paused" },
];

export interface SiteGridProps {
    sites: readonly Property[];
    /** Ids of sites with an incident open right now. */
    liveSiteIds: readonly string[];
    /** beside the search, e.g. the admin's "Add site" */
    actions?: React.ReactNode;
}

/** Every site as a card, searchable and filterable by status. */
export function SiteGrid({ sites, liveSiteIds, actions }: SiteGridProps) {
    const [query, setQuery] = useState("");
    const [filter, setFilter] = useState<Filter>("all");
    const live = new Set(liveSiteIds);

    const q = query.trim().toLowerCase();
    const visible = sites.filter((site) => {
        if (filter === "live" && !live.has(site.id)) return false;
        if (filter !== "all" && filter !== "live" && site.status !== filter) return false;
        return !q || [site.name, site.code, site.region, site.kind, site.company, ...site.owners.map((o) => o.email)].join(" ").toLowerCase().includes(q);
    });

    return (
        <div className="grid gap-6">
            <div role="search" className="flex flex-wrap items-center gap-4">
                <InputGroup className="max-w-sm">
                    <InputGroupAddon>
                        <SearchIcon />
                    </InputGroupAddon>
                    <InputGroupInput
                        type="search"
                        aria-label="Search sites"
                        placeholder="Search by site, reference or owner"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                    />
                </InputGroup>
                <ToggleGroup
                    aria-label="Filter by status"
                    variant="outline"
                    size="sm"
                    value={[filter]}
                    onValueChange={(value) => {
                        const [next] = value as Filter[];
                        if (next) setFilter(next);
                    }}
                >
                    {FILTERS.map((f) => (
                        <ToggleGroupItem key={f.value} value={f.value}>
                            {f.label}
                        </ToggleGroupItem>
                    ))}
                </ToggleGroup>
                {actions && <div className="ml-auto">{actions}</div>}
            </div>

            {visible.length ? (
                <div className="grid gap-5 md:grid-cols-2 2xl:grid-cols-3">
                    {visible.map((site) => {
                        const online = site.cameras.filter((c) => c.state === "Online").length;
                        return (
                            <Link
                                key={site.id}
                                to={`/command/sites/${site.code}`}
                                data-size="sm"
                                className={cn(cardVariants({ variant: "interactive" }), "gap-0 py-0")}
                            >
                                <div className="relative">
                                    <Shot alt="" ratio="16/9" className="border-0 bg-background">
                                        <SiteMap property={site} className="absolute inset-0" />
                                    </Shot>
                                    <div className="absolute inset-x-4 top-4 z-30 flex items-start justify-between gap-3">
                                        <TextSpan size="label" font="mono2" className="bg-background/80 px-2 py-1 text-foreground">
                                            {site.code}
                                        </TextSpan>
                                        <SiteStatusBadge status={site.status} live={live.has(site.id)} className="bg-background/80" />
                                    </div>
                                </div>
                                <div className="grid gap-3 p-(--card-spacing)">
                                    <div className="grid gap-1">
                                        <span className="font-heading text-h4 text-foreground">{site.name}</span>
                                        <TextSpan variant="muted" size="sm">
                                            {[site.kind, site.region].filter(Boolean).join(" · ")}
                                        </TextSpan>
                                    </div>
                                    <TextSpan variant="muted-soft" size="label" font="mono1" className="flex items-center gap-2">
                                        <CctvIcon className="size-3.5" />
                                        {online} / {site.cameras.length} cameras online{site.company ? ` · ${site.company}` : ""}
                                    </TextSpan>
                                </div>
                            </Link>
                        );
                    })}
                </div>
            ) : (
                <Card size="sm">
                    <Empty>
                        <EmptyHeader>
                            <EmptyMedia variant="icon">
                                <SearchXIcon />
                            </EmptyMedia>
                            <EmptyTitle>No sites match</EmptyTitle>
                            <EmptyDescription>Clear the search or pick another status.</EmptyDescription>
                        </EmptyHeader>
                    </Empty>
                </Card>
            )}
        </div>
    );
}
