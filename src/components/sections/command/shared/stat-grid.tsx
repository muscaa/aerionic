import { cn } from "@shared/shadcn/utils";
import { Text, TextSpan } from "@/components/typography";
import { Card, CardContent } from "@/components/ui/card";

export interface StatItem {
    value: string;
    label: string;
    /** Colours the figure, e.g. red while incidents are live. */
    tone?: "default" | "destructive" | "warning";
}

const TONES = {
    default: "text-foreground",
    destructive: "text-destructive",
    warning: "text-warning",
} as const;

/** A row of headline figures, one card each. */
export function StatGrid({ items, className }: { items: readonly StatItem[]; className?: string }) {
    return (
        <div className={cn("grid gap-5 sm:grid-cols-2", items.length > 3 ? "xl:grid-cols-4" : "lg:grid-cols-3", className)}>
            {items.map(({ value, label, tone = "default" }) => (
                <Card key={label} size="sm">
                    <CardContent className="grid gap-2">
                        <Text size="h2" font="heading2" className={cn("tabular-nums", TONES[tone])}>
                            {value}
                        </Text>
                        <TextSpan variant="muted-soft" size="label" font="mono1">
                            {label}
                        </TextSpan>
                    </CardContent>
                </Card>
            ))}
        </div>
    );
}
