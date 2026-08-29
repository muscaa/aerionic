import { PageHeader } from "@/components/sections/shared";
import { TextSpan } from "@/components/typography";

export function DiscoveryHeader() {
    return (
        <PageHeader
            eyebrow="Partners"
            title={
                <>
                    Discuss a
                    <br />
                    <TextSpan variant="color1">partnership.</TextSpan>
                </>
            }
            lead="Forty-five minutes to work out where your capability fits, which sites it suits, and what a first deployment together would realistically look like."
            actions={
                <TextSpan variant="muted-soft" size="label" font="mono1">
                    Slots offered within two working days
                </TextSpan>
            }
        />
    );
}
