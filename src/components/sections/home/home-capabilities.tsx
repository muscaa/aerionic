import { Section } from "@/components/section";
import { TextH4, TextP } from "@/components/typography";
import { SectionHeading, Shot, ShotImage } from "@/components/sections/shared";

const USES = [
    {
        title: "Fire & heat checks",
        body: "Scan stock piles, tanks, switchgear and charging bays for heat that shouldn't be there, before it becomes a fire.",
        shot: {
            name: "silos",
            alt: "Industrial storage silos and processing plant behind a perimeter fence",
        },
    },
    {
        title: "Site mapping",
        body: "Up-to-date aerial maps and 3D models of your site for planning, boundaries, volumes and tracking what's changed.",
        shot: {
            name: "estate",
            alt: "Aerial view of a residential estate bordering open fields",
        },
    },
    {
        title: "Inspection at height",
        body: "Close-up footage of roofs, stacks, cranes and structures — no scaffolding, no cherry picker, no permit to work at height.",
        shot: {
            name: "turbine",
            alt: "A wind turbine photographed from the air during inspection",
        },
    },
    {
        title: "Stock & yard counts",
        body: "A scheduled sweep that counts what's in the yard, spots what's been moved, and flags space you aren't using.",
        shot: {
            name: "cars",
            alt: "Thousands of vehicles parked in tight rows across an open compound",
        },
    },
];

export function HomeCapabilities() {
    return (
        <Section spacing="half" className="grid gap-11">
            <SectionHeading
                plain
                split
                eyebrow="The other 23 hours"
                title={
                    <>
                        The drone doesn&apos;t sit
                        <br />
                        idle between alarms.
                    </>
                }
            >
                <TextP variant="muted">
                    Alarms are rare. The same aircraft, dock and pilot licence
                    you&apos;ve already paid for can do surveying and inspection work the
                    rest of the time — which is usually how the whole system pays for
                    itself.
                </TextP>
            </SectionHeading>

            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
                {USES.map((use) => (
                    <article key={use.title} className="grid content-start gap-4">
                        <Shot alt={use.shot.alt}>
                            <ShotImage name={use.shot.name} />
                        </Shot>
                        <TextH4>{use.title}</TextH4>
                        <TextP variant="muted" size="sm">
                            {use.body}
                        </TextP>
                    </article>
                ))}
            </div>
        </Section>
    );
}
