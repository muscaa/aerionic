import type { Metadata } from "next";

import {
    getIncidents,
    getIncidentsFor,
    getSelectedProperty,
    getViewer,
    propertiesFor,
} from "@server/command";
import { parseIncidentFilters } from "@shared/incidents";
import { pageMetadata } from "@shared/seo";
import { NoSites } from "@/components/sections/command/shared";
import { IncidentBrowser } from "@/components/sections/command/incidents";

export const metadata: Metadata = pageMetadata({
    title: "Incidents",
    description: "Every resolved incident — search, filter and export the full record.",
    path: "/command/incidents",
});

export default async function Page({ searchParams }: PageProps<"/command/incidents">) {
    const viewer = await getViewer();
    const filters = parseIncidentFilters(await searchParams);

    if (viewer.role === "owner") {
        const property = await getSelectedProperty(viewer.user);
        if (!property) {
            return <NoSites description="Your sites appear here once Aerionic has set them up." />;
        }
        return (
            <IncidentBrowser
                incidents={await getIncidents(property)}
                initialFilters={{ ...filters, site: "all" }}
                exportName={property.code}
            />
        );
    }

    const sites = await propertiesFor(viewer);
    return (
        <IncidentBrowser
            incidents={await getIncidentsFor(sites)}
            initialFilters={filters}
            exportName="all-sites"
            sites={sites.map(({ id, name }) => ({ id, name }))}
        />
    );
}
