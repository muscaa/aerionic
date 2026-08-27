import { TextP, TextSpan } from "@/components/typography";
import { Card, CardContent } from "@/components/ui/card";
import { FeatureList } from "./feature-list";

export interface CtaPanelProps {
    eyebrow: string;
    title: React.ReactNode;
    body: string;
    items: readonly string[];
    actions: React.ReactNode;
}

/** The source's `.cta` block: copy and actions beside a short outcomes list. */
export function CtaPanel({
    eyebrow,
    title,
    body,
    items,
    actions,
}: CtaPanelProps) {
    return (
        <Card variant="glow-end" className="py-10 lg:py-14">
            <CardContent className="grid items-center gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-16">
                <div className="grid gap-5">
                    <TextSpan variant="eyebrow" size="eyebrow" font="mono1">
                        {eyebrow}
                    </TextSpan>
                    <TextP size="h2" font="heading1">
                        {title}
                    </TextP>
                    <TextP variant="muted" className="max-w-[46ch]">
                        {body}
                    </TextP>
                    <div className="flex flex-wrap gap-3.5 pt-1">{actions}</div>
                </div>
                <FeatureList items={items} columns={1} />
            </CardContent>
        </Card>
    );
}
