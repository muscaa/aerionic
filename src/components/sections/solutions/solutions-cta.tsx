import { ArrowRightIcon } from "lucide-react";

import { Link } from "@/components/link";
import { Section } from "@/components/section";
import { Button } from "@/components/ui/button";
import { CtaPanel } from "@/components/sections/shared";

export function SolutionsCta() {
    return (
        <Section spacing="half">
            <CtaPanel
                eyebrow="Security-first, outcomes-driven"
                title={
                    <>
                        Let&apos;s build the right
                        <br />
                        solution for your site.
                    </>
                }
                body="Send us your site layout and current response arrangement. We'll come back with a recommended tier and what it would take to run it."
                items={[
                    "Recommended tier with reasoning",
                    "Dock siting and coverage estimate",
                    "Regulatory path for your airspace",
                    "Pilot scope and indicative pricing",
                ]}
                actions={
                    <>
                        <Button render={<Link to="/contact" />}>
                            Discuss your site
                            <ArrowRightIcon data-icon="inline-end" />
                        </Button>
                        <Button variant="outline" render={<Link to="/discovery" />}>
                            Discuss a partnership
                            <ArrowRightIcon data-icon="inline-end" />
                        </Button>
                    </>
                }
            />
        </Section>
    );
}
