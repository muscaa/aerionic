import { Section } from "@/components/section";
import { TextH3, TextP, TextSpan } from "@/components/typography";
import { Chain, SectionHeading, type ChainItem } from "@/components/sections/shared";
import { IncidentProof } from "./incident-proof";

/** The source's `.tl` is `.chain` with a clock reading in place of the step number. */
const STEPS: readonly ChainItem[] = [
    {
        label: "T + 0s",
        title: "Alarm raised",
        detail: "A fence sensor, camera analytic or gate contact trips. It lands in the Aerionic queue with a location on the site map.",
    },
    {
        label: "T + 15s",
        title: "Drone launched",
        detail: "The dock opens and the aircraft flies the alarm point autonomously. No pilot has to be called out of bed.",
    },
    {
        label: "T + 45s",
        title: "Eyes on the spot",
        detail: "Thermal and optical video overhead. The operator can now see whether it's a person, a fox, or a branch in the wind.",
    },
    {
        label: "T + 60s",
        title: "Challenged from the air",
        detail: "Spotlight, siren and a live voice over the speaker. Most opportunist intruders leave at this point.",
    },
    {
        label: "T + 90s",
        title: "Ground units moving",
        detail: "If they stay, guards and K9 are dispatched and tracked in while the drone holds the target. Everything is recorded.",
    },
];

export function HomeTimeline() {
    return (
        <Section className="grid gap-11">
            <SectionHeading
                split
                eyebrow="The first 90 seconds"
                title={
                    <>
                        What happens when
                        <br />
                        an alarm goes off.
                    </>
                }
            >
                <TextP variant="muted">
                    A typical sequence on a live site. Nobody has to decide to launch the
                    drone — the alarm does that. The operator&apos;s job is to look at
                    what comes back and decide whether to send people.
                </TextP>
            </SectionHeading>

            <Chain items={STEPS} />

            <div className="grid items-end gap-8 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] lg:gap-12">
                <IncidentProof />

                <div className="grid gap-4 lg:mb-16">
                    <TextSpan variant="muted-soft" size="label" font="mono1">
                        What the operator sees
                    </TextSpan>
                    <TextH3>This is where the guessing stops.</TextH3>
                    <TextP variant="muted" size="sm">
                        A warm engine block, a person crouched behind a wheel arch, or an
                        empty yard — thermal tells you in a glance, in total darkness.
                        Every frame is timestamped and geotagged, so the same footage
                        works later as evidence for the police and your insurer.
                    </TextP>
                </div>
            </div>
        </Section>
    );
}
