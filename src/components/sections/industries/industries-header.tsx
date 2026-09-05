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
                        Where a drone beats{" "}
                        <TextSpan variant="color1">a patrol.</TextSpan>
                    </>
                }
                lead="Sites with a long perimeter, valuable things that fit in a van, and a response that has to cross half a mile of dark yard to get anywhere. These are the places where forty seconds in the air is worth more than another camera."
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
