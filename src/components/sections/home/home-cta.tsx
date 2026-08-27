import { ArrowRightIcon } from "lucide-react";

import { Link } from "@/components/link";
import { Section } from "@/components/section";
import { Button } from "@/components/ui/button";
import { CtaPanel } from "@/components/sections/shared";

export function HomeCta() {
    return (
        <Section spacing="half">
            <CtaPanel
                eyebrow="Book a walkthrough"
                title="Turn alerts into action."
                body="Tell us about your site and we'll show you what the first 90 seconds of an incident would look like on it."
                items={[
                    "45-minute platform walkthrough",
                    "Review of your current alarm response times",
                    "Coverage and dock siting for your layout",
                    "Pilot scope, timeline and indicative pricing",
                ]}
                actions={
                    <Button render={<Link to="/contact" />}>
                        Discuss your site
                        <ArrowRightIcon data-icon="inline-end" />
                    </Button>
                }
            />
        </Section>
    );
}
