import {
    getIncidents,
    getIncidentStats,
    getOwner,
    getSelectedProperty,
} from "@server/command";
import { CommandPageHeader } from "@/components/sections/command/shared";
import {
    PropertyCameras,
    PropertyCover,
    PropertyOverview,
    PropertyStats,
    RecentIncidents,
} from "@/components/sections/command/overview";

export default async function Page() {
    const owner = await getOwner();
    const property = await getSelectedProperty(owner);
    const incidents = await getIncidents(property);
    const stats = await getIncidentStats(incidents);

    return (
        <>
            <CommandPageHeader
                eyebrow={owner.company}
                title={`Welcome back, ${owner.name.split(/\s+/)[0]}`}
            />

            <PropertyStats stats={stats} />

            <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,21.25rem)]">
                <PropertyOverview property={property} />
                <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-1">
                    <PropertyCover property={property} />
                    <PropertyCameras property={property} />
                </div>
            </div>

            <RecentIncidents incidents={incidents.slice(0, 5)} />
        </>
    );
}
