import type { IncidentStats } from "@type/command";
import { Text, TextSpan } from "@/components/typography";
import { Card, CardContent } from "@/components/ui/card";

export function PropertyStats({ stats }: { stats: IncidentStats }) {
    const items = [
        { value: String(stats.lastMonth), label: "Incidents · last 30 days" },
        { value: `${stats.averageReviewSeconds} s`, label: "Average time to review" },
        { value: String(stats.total), label: "Incidents · all time" },
    ];

    return (
        <div className="grid gap-5 sm:grid-cols-3">
            {items.map(({ value, label }) => (
                <Card key={label} size="sm">
                    <CardContent className="grid gap-2">
                        <Text size="h2" font="heading2" className="text-foreground tabular-nums">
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
