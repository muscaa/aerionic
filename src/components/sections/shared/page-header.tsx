import { TextH1, TextP, TextSpan } from "@/components/typography";

export interface PageHeaderProps {
    eyebrow: string;
    /** Rendered inside the display heading, so it may carry `<br />` and accents. */
    title: React.ReactNode;
    lead: string;
    /** Buttons or links shown under the lead. */
    actions?: React.ReactNode;
}

/** The source's `.sec-head--split`: heading on the left, supporting copy on the right. */
export function PageHeader({ eyebrow, title, lead, actions }: PageHeaderProps) {
    return (
        <header className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,42ch)] lg:items-end lg:gap-20">
            <div className="grid gap-6">
                <TextSpan variant="eyebrow" size="eyebrow" font="mono1">
                    {eyebrow}
                </TextSpan>
                <TextH1 size="display">{title}</TextH1>
            </div>
            <div className="grid gap-6">
                <TextP variant="foreground-soft" size="lead">
                    {lead}
                </TextP>
                {actions && <div className="flex flex-wrap gap-3.5">{actions}</div>}
            </div>
        </header>
    );
}

export interface SectionHeadingProps {
    eyebrow: string;
    title?: React.ReactNode;
    /** Greys the eyebrow and its rule, matching `.eyebrow--plain`. */
    plain?: boolean;
    /** `.sec-head--split`: heading left, supporting copy in a column on the right. */
    split?: boolean;
    children?: React.ReactNode;
}

/** The source's plain `.sec-head`, used to introduce a section mid-page. */
export function SectionHeading({
    eyebrow,
    title,
    plain,
    split,
    children,
}: SectionHeadingProps) {
    const heading = (
        <div className="grid gap-5">
            <TextSpan
                variant={plain ? "eyebrow-plain" : "eyebrow"}
                size="eyebrow"
                font="mono1"
            >
                {eyebrow}
            </TextSpan>
            {title && (
                <TextP size="h2" font="heading1">
                    {title}
                </TextP>
            )}
        </div>
    );

    if (split) {
        return (
            <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,42ch)] lg:items-end lg:gap-20">
                {heading}
                {children}
            </div>
        );
    }

    return (
        <div className="grid max-w-[70ch] gap-5">
            {heading}
            {children}
        </div>
    );
}
