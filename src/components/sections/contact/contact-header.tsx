import { TextH1, TextP, TextSpan } from "@/components/typography";

export function ContactHeader() {
    return (
        <header className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,42ch)] lg:items-end lg:gap-20">
            <div className="grid gap-6">
                <TextSpan variant="eyebrow" size="eyebrow" font="mono1">
                    Discuss your site
                </TextSpan>
                <TextH1 size="display">
                    Tell us what
                    <br />
                    your site <TextSpan variant="color1">looks like.</TextSpan>
                </TextH1>
            </div>
            <div className="grid gap-6">
                <TextP variant="foreground-soft" size="lead">
                    Send us the layout, the alarm volume and how response works today.
                    We&apos;ll come back with what the first 90 seconds of an incident
                    would look like on your site.
                </TextP>
                {/* <TextP variant="muted-soft" size="label" font="mono1">
                    Most enquiries answered within one working day
                </TextP> */}
            </div>
        </header>
    );
}
