import { cn } from "@shared/shadcn/utils";
import { TextSpan } from "@/components/typography";

export interface FeatureListProps {
    items: readonly string[];
    /** Two columns matches the source's `.tier__feat`; one suits narrow rails. */
    columns?: 1 | 2;
    className?: string;
}

/** The source's `.feat` rows — a rotated square bullet against tight copy. */
export function FeatureList({ items, columns = 2, className }: FeatureListProps) {
    return (
        <ul
            className={cn(
                "grid content-start gap-2.5",
                columns === 2 && "sm:grid-cols-2 sm:gap-x-6",
                className
            )}
        >
            {items.map((item) => (
                <li key={item} className="flex gap-3">
                    <span
                        aria-hidden="true"
                        className="mt-2 size-1.5 shrink-0 rotate-45 bg-primary opacity-85"
                    />
                    <TextSpan variant="foreground-soft" size="sm">
                        {item}
                    </TextSpan>
                </li>
            ))}
        </ul>
    );
}
