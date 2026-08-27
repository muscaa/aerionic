import type { LucideIcon } from "lucide-react";

import { TextH4, TextP } from "@/components/typography";
import { Card, CardContent } from "@/components/ui/card";

export interface QuietGridItem {
    icon: LucideIcon;
    title: string;
    detail: string;
}

export interface QuietGridProps {
    items: readonly QuietGridItem[];
}

/**
 * The source's `.qgrid`: cards butted together over a hairline background so the
 * 1px gaps read as dividers rather than gutters.
 */
export function QuietGrid({ items }: QuietGridProps) {
    return (
        <div className="grid gap-px bg-border-soft ring-1 ring-border-soft sm:grid-cols-2 lg:grid-cols-4">
            {items.map(({ icon: Icon, title, detail }) => (
                <Card key={title} variant="interactive" className="ring-0">
                    <CardContent className="grid gap-5">
                        <Icon className="size-6 text-primary" />
                        <div className="grid gap-2.5">
                            <TextH4>{title}</TextH4>
                            <TextP variant="muted" size="sm">
                                {detail}
                            </TextP>
                        </div>
                    </CardContent>
                </Card>
            ))}
        </div>
    );
}
