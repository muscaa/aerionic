import { TextH1, TextP, TextSpan } from "@/components/typography";

export interface CommandPageHeaderProps {
    eyebrow: string;
    title: React.ReactNode;
    description?: string;
    /** Buttons aligned to the right of the heading. */
    actions?: React.ReactNode;
}

/** The heading every portal page opens with. */
export function CommandPageHeader({ eyebrow, title, description, actions }: CommandPageHeaderProps) {
    return (
        <header className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
            <div className="grid gap-5">
                <TextSpan variant="eyebrow" size="eyebrow" font="mono1">
                    {eyebrow}
                </TextSpan>
                <TextH1 size="h2">{title}</TextH1>
                {description && (
                    <TextP variant="muted" className="max-w-[56ch]">
                        {description}
                    </TextP>
                )}
            </div>
            {actions && <div className="flex flex-wrap gap-3.5">{actions}</div>}
        </header>
    );
}
