import type { LucideIcon } from "lucide-react";

import { cn } from "@shared/shadcn/utils";
import { TextH2, TextP, TextSpan } from "@/components/typography";

export interface NumberedRowProps {
    index: number;
    /** Optional leading glyph; the platform tiers run without one. */
    icon?: LucideIcon;
    title: React.ReactNode;
    body: string;
    /** Rendered under the body — typically a link out to a detail page. */
    action?: React.ReactNode;
    /** Optional leading visual; shifts the row to a four-column layout. */
    media?: React.ReactNode;
    /** Optional for hiding the numbers, kinda defeats the purpose of this component, but useful for reusing shitty code easier */
    hideNumbers?: boolean;
    /** Right-hand column: supporting copy, tags or a feature list. */
    children: React.ReactNode;
}

/**
 * The source's `.row`: an index gutter, the headline block, and a side column,
 * with a primary-tinted wash bleeding in from the left on hover.
 */
export function NumberedRow({
    index,
    icon: Icon,
    title,
    body,
    action,
    media,
    hideNumbers,
    children,
}: NumberedRowProps) {
    return (
        <article
            className={cn(
                "group/row relative grid gap-5 border-b border-border-soft py-8 lg:gap-8",
                media ?
                    hideNumbers ?
                        "lg:grid-cols-[minmax(0,17rem)_minmax(0,1fr)_minmax(0,1fr)] lg:pl-2.5"
                        : "lg:grid-cols-[2.5rem_minmax(0,17rem)_minmax(0,1fr)_minmax(0,1fr)]"
                    : hideNumbers ?
                        "lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.15fr)] lg:pl-3.5"
                        : "lg:grid-cols-[3.5rem_minmax(0,0.95fr)_minmax(0,1.15fr)]"
            )}
        >
            <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 -inset-x-6 bg-linear-to-r from-primary/6 to-transparent to-55% opacity-0 transition-opacity duration-500 ease-brand group-hover/row:opacity-100 lg:-inset-x-11"
            />

            {
                !hideNumbers && (
                    <TextSpan
                        variant="muted-soft"
                        size="label"
                        font="mono2"
                        className="pt-1.5 transition-colors duration-500 group-hover/row:text-primary max-lg:hidden"
                    >
                        {String(index).padStart(2, "0")}
                    </TextSpan>
                )
            }

            {media}

            <div className="grid content-start gap-3.5">
                <div className="flex items-center gap-3.5">
                    {Icon && (
                        <Icon aria-hidden="true" className="size-5 shrink-0 text-primary" />
                    )}
                    <TextH2 size="h3">{title}</TextH2>
                </div>
                <TextP variant="muted">{body}</TextP>
                {action}
            </div>

            <div className="grid content-start gap-3">{children}</div>
        </article>
    );
}
