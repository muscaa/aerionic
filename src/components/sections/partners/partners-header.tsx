import { ArrowRightIcon } from "lucide-react";

import { Link } from "@/components/link";
import { Section } from "@/components/section";
import { TextSpan } from "@/components/typography";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/sections/shared";

export function PartnersHeader() {
    return (
        <Section spacing="half">
            <PageHeader
                eyebrow="Partners"
                title={
                    <>
                        Build with
                        <br />
                        <TextSpan variant="color1">Aerionic.</TextSpan>
                    </>
                }
                lead="We don't build the aircraft, fly every shift or run every K9 van. We build the system that ties them together — and we're selecting partners for five clearly defined roles."
                actions={
                    <>
                        <Button render={<Link to="/discovery" />}>
                            Discuss a partnership
                            <ArrowRightIcon data-icon="inline-end" />
                        </Button>
                        <Button variant="outline" render={<Link to="/industries" />}>
                            See industries
                            <ArrowRightIcon data-icon="inline-end" />
                        </Button>
                    </>
                }
            />
        </Section>
    );
}
