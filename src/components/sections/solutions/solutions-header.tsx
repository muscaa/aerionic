import { ArrowRightIcon } from "lucide-react";

import { Link } from "@/components/link";
import { Section } from "@/components/section";
import { TextSpan } from "@/components/typography";
import { Button } from "@/components/ui/button";
import { Chain, PageHeader, type ChainItem } from "@/components/sections/shared";

const PIPELINE: readonly ChainItem[] = [
    {
        label: "Step 01",
        title: "Detect",
        detail: "Every camera, sensor and alarm on the site lands in one queue.",
    },
    {
        label: "Step 02",
        title: "Verify",
        detail:
            "A drone flies out and shows you what tripped it, before anyone is sent.",
    },
    {
        label: "Step 03",
        title: "Deter",
        detail: "Light, siren and a live voice from above. Most people leave.",
    },
    {
        label: "Step 04",
        title: "Respond",
        detail: "Guards and K9 go in guided by the live view from overhead.",
    },
    {
        label: "Step 05",
        title: "Report",
        detail:
            "A complete, timestamped record for the police and your insurer.",
    },
];

export function SolutionsHeader() {
    return (
        <Section spacing="half" className="grid gap-12 lg:gap-16">
            <PageHeader
                eyebrow="Solutions"
                title={
                    <>
                        See it.
                        <br />
                        Check it.
                        <br />
                        End <TextSpan variant="color1">it.</TextSpan>
                    </>
                }
                lead="One system that catches the alarm, sends a drone to find out what caused it, tries to end it from the air, and puts people on the ground when it doesn't end on its own."
                actions={
                    <>
                        <Button render={<Link to="/contact" />}>
                            Discuss your site
                            <ArrowRightIcon data-icon="inline-end" />
                        </Button>
                        <Button variant="outline" render={<Link to="/industries" />}>
                            See industries
                            <ArrowRightIcon data-icon="inline-end" />
                        </Button>
                    </>
                }
            />
            <Chain items={PIPELINE} />
        </Section>
    );
}
