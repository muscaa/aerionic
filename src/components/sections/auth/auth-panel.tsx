import { TextH1, TextP, TextSpan } from "@/components/typography";
import { Card, CardContent } from "@/components/ui/card";

export interface AuthPanelProps {
    title: string;
    description: string;
    /** The form. */
    children: React.ReactNode;
    /** Under the card — the link across to the other screen. */
    footer: React.ReactNode;
}

/** Heading, form card and switch link shared by sign-in and sign-up. */
export function AuthPanel({ title, description, children, footer }: AuthPanelProps) {
    return (
        <div className="grid w-full max-w-xl gap-6">
            <Card variant="glow" className="py-10">
                <CardContent className="grid gap-8">
                    <header className="grid gap-4">
                        <TextSpan variant="eyebrow" size="eyebrow" font="mono1">
                            Owner portal
                        </TextSpan>
                        <TextH1 size="h2">{title}</TextH1>
                        <TextP variant="muted">{description}</TextP>
                    </header>
                    {children}
                </CardContent>
            </Card>
            <TextP variant="muted" size="sm" className="text-center">
                {footer}
            </TextP>
        </div>
    );
}
