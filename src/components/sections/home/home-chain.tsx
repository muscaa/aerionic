import { Section } from "@/components/section";
import { Chain, SectionHeading, type ChainItem } from "@/components/sections/shared";

const INCIDENT_CHAIN: readonly ChainItem[] = [
    {
        label: "01",
        title: "Connected detection",
        detail:
            "Cameras, perimeter alarms, access control and site sensors feed one alarm queue.",
    },
    {
        label: "02",
        title: "Aerial verification",
        detail:
            "An aircraft launches on the alarm and puts thermal and optical eyes on the point.",
    },
    {
        label: "03",
        title: "Active deterrence",
        detail:
            "Spotlight, siren and two-way audio give intruders a reason to leave before it escalates.",
    },
    {
        label: "04",
        title: "Coordinated response",
        detail:
            "Guards, K9 units and vehicles move with live overhead intelligence guiding them.",
    },
    {
        label: "05",
        title: "Record & report",
        detail: "Every action is timestamped, stored and exportable as evidence.",
    },
];

export function HomeChain() {
    return (
        <Section spacing="half" className="grid gap-11">
            <SectionHeading
                eyebrow="The incident chain"
                title={
                    <>
                        Five steps between an alarm
                        <br />
                        and a resolved incident.
                    </>
                }
            />
            <Chain items={INCIDENT_CHAIN} />
        </Section>
    );
}
