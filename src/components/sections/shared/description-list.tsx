import { cn } from "@shared/shadcn/utils";

export interface DescriptionListItem {
    term: string;
    detail: React.ReactNode;
}

export interface DescriptionListProps {
    items: readonly DescriptionListItem[];
    className?: string;
}

/**
 * Term / value pairs, the term in muted mono on the left and the value pushed
 * right. shadcn has no description-list primitive, so this is a local one.
 */
export function DescriptionList({ items, className }: DescriptionListProps) {
    return (
        <dl className={cn("grid grid-cols-[auto_minmax(0,1fr)]", className)}>
            {items.map(({ term, detail }) => (
                <div
                    key={term}
                    className="col-span-2 grid grid-cols-subgrid items-baseline gap-x-6 border-b border-border-soft py-3 first:pt-0 last:border-b-0 last:pb-0"
                >
                    <dt className="font-mono text-label text-muted-foreground-soft uppercase">
                        {term}
                    </dt>
                    <dd className="text-right text-sm text-foreground">{detail}</dd>
                </div>
            ))}
        </dl>
    );
}
