import type { IncidentStats } from "@type/command";
import { StatGrid } from "../shared";

export function PropertyStats({ stats }: { stats: IncidentStats }) {
    return (
        <StatGrid
            items={[
                { value: String(stats.lastMonth), label: "Incidents · last 30 days" },
                { value: `${stats.averageReviewSeconds} s`, label: "Average time to review" },
                { value: String(stats.total), label: "Incidents · all time" },
            ]}
        />
    );
}
