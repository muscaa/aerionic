import { Section } from "@/components/section";
import { TextH3, TextP, TextSpan } from "@/components/typography";
import { SectionHeading, Shot, ShotImage } from "@/components/sections/shared";

const PARTS = [
    {
        step: "01",
        kicker: "Command",
        title: "Every alarm on one screen",
        body: "Your cameras, perimeter sensors, access control and gate alarms all feed one queue. The operator stops hopping between four systems and sees the whole site in one place.",
        shot: {
            name: "ops",
            alt: "A security operator watching a wall of live camera feeds in a control room",
        },
    },
    {
        step: "02",
        kicker: "Aerial response",
        title: "A drone that checks for you",
        body: "It lives in a weatherproof dock on your site, charging. On an alarm it launches on its own, flies to the exact coordinates, and streams thermal and daylight video back — then warns whoever is down there over a speaker.",
        shot: {
            name: "drones",
            alt: "Two security drones flying beside fixed CCTV cameras over a perimeter fence",
        },
    },
    {
        step: "03",
        kicker: "Ground response",
        title: "People who actually turn up",
        body: "If it's a real intrusion, guards, K9 handlers and mobile units are dispatched — and they arrive already knowing how many people are on site and where they are, because the drone is still watching.",
        shot: {
            name: "guard",
            alt: "A uniformed security officer on the ground at night with vehicles behind",
        },
    },
];

export function HomeWhat() {
    return (
        <Section spacing="half" className="grid gap-11">
            <SectionHeading
                split
                eyebrow="What Aerionic is"
                title={
                    <>
                        Cameras see it.
                        <br />
                        We go and look.
                    </>
                }
            >
                <TextP variant="muted">
                    Almost every site already has cameras, fences and alarms. What they
                    don&apos;t have is anything that goes and checks when one of them
                    goes off. Aerionic is three parts — a control screen, a drone, and a
                    response team — wired together so that checking happens
                    automatically.
                </TextP>
            </SectionHeading>

            <div className="grid gap-9 lg:grid-cols-3 lg:gap-8">
                {PARTS.map((part) => (
                    <article key={part.step} className="grid content-start gap-4">
                        <Shot alt={part.shot.alt} ratio="16/9">
                            <ShotImage name={part.shot.name} />
                        </Shot>

                        <div className="flex items-baseline gap-3">
                            <TextSpan variant="color1" size="label" font="mono2">
                                {part.step}
                            </TextSpan>
                            <TextSpan
                                variant="color1"
                                size="label"
                                font="mono1"
                                className="font-semibold"
                            >
                                {part.kicker}
                            </TextSpan>
                        </div>

                        <TextH3>{part.title}</TextH3>
                        <TextP variant="muted">{part.body}</TextP>
                    </article>
                ))}
            </div>
        </Section>
    );
}
