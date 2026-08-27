import type { LucideIcon } from "lucide-react";

import { Text, TextP, TextSpan } from "@/components/typography";

export interface ChainItem {
    /** Shown above the title — either a step label or an icon. */
    label?: string;
    icon?: LucideIcon;
    title: string;
    detail: string;
}

export interface ChainProps {
    items: readonly ChainItem[];
}

/**
 * The source's `.chain` rail: equal columns divided by hairlines, each revealing
 * a primary-coloured rule along its top edge on hover.
 */
export function Chain({ items }: ChainProps) {
    return (
        <div className="grid border-t border-border sm:grid-cols-2 lg:grid-cols-5">
            {items.map(({ label, icon: Icon, title, detail }) => (
                <div
                    key={title}
                    className="group/chain relative border-b border-border-soft py-8 lg:border-r lg:border-b-0 lg:pr-7 lg:not-first:pl-7 lg:last:border-r-0"
                >
                    <span className="absolute inset-x-0 -top-px h-px origin-left scale-x-0 bg-primary transition-transform duration-500 ease-brand group-hover/chain:scale-x-100" />

                    <div className="mb-4 flex h-4 items-center text-primary">
                        {Icon ? (
                            <Icon className="size-4" />
                        ) : (
                            <TextSpan size="label" font="mono2">
                                {label}
                            </TextSpan>
                        )}
                    </div>
                    <Text font="heading2" size="h4" className="mb-2.5 text-foreground">
                        {title}
                    </Text>
                    <TextP variant="muted" size="sm">
                        {detail}
                    </TextP>
                </div>
            ))}
        </div>
    );
}
