import {
    getIncidents,
    getIncidentStats,
    getOwner,
    resolveProperty,
} from "@server/command";
import { Main } from "@/components/main";
import { Section } from "@/components/section";
import {
    CommandHeader,
    ControlRoom,
    PropertyCameras,
    PropertyCover,
    PropertyOverview,
    PropertyStats,
    RecentIncidents,
} from "@/components/sections/command";

export default async function Page({ searchParams }: PageProps<"/command">) {
    const { property: propertyId } = await searchParams;
    const owner = await getOwner();
    const property = resolveProperty(
        owner,
        typeof propertyId === "string" ? propertyId : undefined
    );
    const incidents = await getIncidents(property);
    const stats = await getIncidentStats(incidents);

    return (
        <Main>
            <Section spacing="half" className="grid gap-10 lg:gap-12">
                <CommandHeader owner={owner} property={property} />

                <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,21.25rem)]">
                    <div className="grid min-w-0 gap-5">
                        <PropertyOverview property={property} />
                        <PropertyStats stats={stats} />
                        <RecentIncidents incidents={incidents.slice(0, 5)} />
                    </div>
                    <div className="grid gap-5">
                        <PropertyCover property={property} />
                        <PropertyCameras property={property} />
                        <ControlRoom />
                    </div>
                </div>
            </Section>
        </Main>
    );
}
