"use client";

import { Fragment } from "react";
import { usePathname } from "next/navigation";

import type { UrlRoute } from "@shared/routing";
import { Link } from "@/components/link";
import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
    BreadcrumbPage,
    BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { ThemeToggle } from "./theme-toggle";

const SEGMENT_LABELS: Record<string, string> = {
    active: "Active incidents",
    incidents: "Incidents",
    sites: "Sites",
    settings: "Site settings",
    users: "Users",
    account: "Account",
};

/** `/command/incidents/INC-5193` → Overview › Incidents › INC-5193 */
function useCrumbs() {
    const pathname = usePathname();
    const segments = pathname.split("/").filter(Boolean).slice(1); // drop "command"

    return [
        { label: "Overview", href: "/command" },
        ...segments.map((segment, i) => ({
            label: SEGMENT_LABELS[segment] ?? decodeURIComponent(segment),
            href: `/command/${segments.slice(0, i + 1).join("/")}`,
        })),
    ];
}

/** The bar above every portal page: sidebar toggle, where you are, and the light / dark switch. */
export function CommandSiteHeader() {
    const crumbs = useCrumbs();

    return (
        <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center gap-3 border-b border-border-soft bg-background/95 px-4 supports-backdrop-filter:backdrop-blur-md md:px-6">
            <SidebarTrigger className="-ml-2 px-0" />
            <Separator orientation="vertical" className="data-vertical:h-4 data-vertical:self-center" />
            <Breadcrumb>
                <BreadcrumbList>
                    {crumbs.map((crumb, i) => {
                        const last = i === crumbs.length - 1;
                        return (
                            <Fragment key={crumb.href}>
                                {i > 0 && <BreadcrumbSeparator />}
                                <BreadcrumbItem>
                                    {last ? (
                                        <BreadcrumbPage>{crumb.label}</BreadcrumbPage>
                                    ) : (
                                        <BreadcrumbLink render={<Link to={crumb.href as UrlRoute} />}>
                                            {crumb.label}
                                        </BreadcrumbLink>
                                    )}
                                </BreadcrumbItem>
                            </Fragment>
                        );
                    })}
                </BreadcrumbList>
            </Breadcrumb>
            {/* TODO: drop once the portal runs on real data */}
            <Badge variant="outline" className="ml-auto max-sm:hidden">Demo data</Badge>
            <ThemeToggle className="-mr-2 shrink-0 max-sm:ml-auto" />
        </header>
    );
}
