import { ArrowRightIcon } from "lucide-react";

import { Link } from "@/components/link";
import { Section } from "@/components/section";
import { Button } from "@/components/ui/button";
import { CtaPanel } from "@/components/sections/shared";

export function IndustriesCta() {
    return (
        <Section spacing="half">
            <CtaPanel
                eyebrow="Site assessment"
                title={
                    <>
                        Let&apos;s secure
                        <br />
                        what matters.
                    </>
                }
                body="We'll look at your layout, your alarm volume and your current response times, then tell you honestly whether aerial response is worth it for your site."
                items={[
                    "Site assessment consultation",
                    "Pilot planning and feasibility",
                    "Tailored solution recommendation",
                    "Deployment roadmap",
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
