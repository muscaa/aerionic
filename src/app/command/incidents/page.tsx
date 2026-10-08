import type { Metadata } from "next";

import { getIncidents, getOwner, getSelectedProperty } from "@server/command";
import { parseIncidentFilters } from "@shared/incidents";
import { pageMetadata } from "@shared/seo";
import { Main } from "@/components/main";
import { Section } from "@/components/section";
import { IncidentBrowser } from "@/components/sections/command";

export const metadata: Metadata = pageMetadata({
    title: "Incidents",
    description:
        "Every incident recorded at your property — search, filter and export the full record.",
    path: "/command/incidents",
});

export default async function Page({ searchParams }: PageProps<"/command/incidents">) {
    const owner = await getOwner();
    const property = await getSelectedProperty(owner);
    const incidents = await getIncidents(property);
    const filters = parseIncidentFilters(await searchParams);

    return (
        <Main>
            <Section spacing="half">
                <IncidentBrowser
                    incidents={incidents}
                    initialFilters={filters}
                    propertyId={property.id}
                />
            </Section>
        </Main>
    );
}
