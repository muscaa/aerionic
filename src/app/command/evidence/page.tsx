import type { Metadata } from "next";

import {
    getIncidents,
    getIncidentsFor,
    getSelectedProperty,
    getViewer,
    propertiesFor,
} from "@server/command";
import { pageMetadata } from "@shared/seo";
import { EvidenceBrowser } from "@/components/sections/command/evidence";

export const metadata: Metadata = pageMetadata({
    title: "Evidence",
    description: "Retained footage and records for every incident, with downloadable evidence packs.",
    path: "/command/evidence",
});

const slim = ({ id, name, retentionDays }: { id: string; name: string; retentionDays: number }) => ({ id, name, retentionDays });

export default async function Page() {
    const viewer = await getViewer();

    if (viewer.role === "owner") {
        const property = await getSelectedProperty(viewer.user);
        return <EvidenceBrowser incidents={await getIncidents(property)} sites={[slim(property)]} />;
    }

    const sites = propertiesFor(viewer);
    return <EvidenceBrowser incidents={await getIncidentsFor(sites)} sites={sites.map(slim)} />;
}
