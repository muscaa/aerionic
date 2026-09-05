import { Section } from "@/components/section";
import { TextH3, TextP, TextSpan } from "@/components/typography";
import { SectionHeading } from "@/components/sections/shared";

const MATCHES = [
    {
        problem: "“I can't see what's happening across the site.”",
        deployment:
            "Aerionic Command — sensor fusion, live video, one alarm queue and an incident timeline.",
        outcome: "Operators stop switching systems and start closing alarms.",
    },
    {
        problem: "“We send people to alarms that turn out to be nothing.”",
        deployment:
            "Command + integrated aerial response — thermal confirmation overhead before anyone moves.",
        outcome: "False-alarm callouts drop; real incidents get attention sooner.",
    },
    {
        problem: "“By the time we get there, they're gone — with our stock.”",
        deployment:
            "Command + aerial and ground response — deterrence overhead, K9 and mobile units guided in.",
        outcome: "Intruders are challenged in seconds and followed until units arrive.",
    },
];

const COLUMNS = ["What you're dealing with", "What we put in", "What changes"];

const ROW_GRID =
    "grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)_minmax(0,0.9fr)] md:gap-11";

export function SolutionsMatchTable() {
    return (
        <Section spacing="half" className="grid gap-11">
            <SectionHeading
                eyebrow="Choosing a tier"
                title={
                    <>
                        Match the problem
                        <br />
                        to the deployment.
                    </>
                }
            />

            <div className="border-t border-border">
                <div className={`${ROW_GRID} border-b border-border-soft py-3.5 max-md:hidden`}>
                    {COLUMNS.map((column) => (
                        <TextSpan
                            key={column}
                            variant="muted-soft"
                            size="label"
                            font="mono1"
                        >
                            {column}
                        </TextSpan>
                    ))}
                </div>

                {MATCHES.map(({ problem, deployment, outcome }) => (
                    <div
                        key={problem}
                        className={`${ROW_GRID} items-start border-b border-border-soft py-7`}
                    >
                        <TextH3 size="h4" font="heading2">
                            {problem}
                        </TextH3>
                        <TextP variant="muted">{deployment}</TextP>
                        <TextP variant="muted-soft" size="sm">
                            {outcome}
                        </TextP>
                    </div>
                ))}
            </div>
        </Section>
    );
}
