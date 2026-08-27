import { ArrowRightIcon } from "lucide-react";

import { Link } from "@/components/link";
import { Section } from "@/components/section";
import { TextSpan } from "@/components/typography";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/sections/shared";

export function IndustriesHeader() {
    return (
        <Section spacing="half">
            <PageHeader
                eyebrow="Industries"
                title={
                    <>
                        Active aerial security for{" "}
                        <TextSpan variant="color1">high-value environments.</TextSpan>
                    </>
                }
                lead="Purpose-built for sites where the perimeter is long, the assets are portable, and a patrol on foot will always be too late."
                actions={
                    <>
                        <Button render={<Link to="/contact" />}>
                            Discuss your site
                            <ArrowRightIcon data-icon="inline-end" />
                        </Button>
                        <Button variant="outline" render={<Link to="/solutions" />}>
                            See our solutions
                            <ArrowRightIcon data-icon="inline-end" />
                        </Button>
                    </>
                }
            />
        </Section>
    );
}
