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
        detail: "See more of your site, from more sources, in one queue.",
    },
    {
        label: "Step 02",
        title: "Verify",
        detail: "Know what tripped it before anyone is dispatched.",
    },
    {
        label: "Step 03",
        title: "Deter",
        detail: "Make staying on site the harder option.",
    },
    {
        label: "Step 04",
        title: "Respond",
        detail: "Move the right people to the right place, fast.",
    },
    {
        label: "Step 05",
        title: "Report",
        detail: "Hand over a complete, timestamped record.",
    },
];

export function SolutionsHeader() {
    return (
        <Section spacing="half" className="grid gap-12 lg:gap-16">
            <PageHeader
                eyebrow="Solutions"
                title={
                    <>
                        From command
                        <br />
                        to <TextSpan variant="color1">response.</TextSpan>
                    </>
                }
                lead="One platform that sees the alarm, confirms what caused it, tries to end it, and sends the right people when it doesn't end on its own."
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
