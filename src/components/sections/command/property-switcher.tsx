"use client";

import { useOptimistic, useTransition } from "react";
import { useRouter } from "next/navigation";

import { toHref } from "@shared/routing";
import type { Property } from "@type/command";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

export interface PropertySwitcherProps {
    properties: readonly Pick<Property, "id" | "name">[];
    activeId: string;
}

/**
 * Picks which property the overview shows. The choice lives in `?property=` so
 * it survives a refresh and can be linked to; the pressed state flips straight
 * away while the server renders the new property.
 */
export function PropertySwitcher({ properties, activeId }: PropertySwitcherProps) {
    const router = useRouter();
    const [, startTransition] = useTransition();
    const [selected, setSelected] = useOptimistic(activeId);

    return (
        <ToggleGroup
            aria-label="Property"
            variant="outline"
            size="sm"
            value={[selected]}
            onValueChange={(value) => {
                // Re-pressing the active property clears the group; keep one selected.
                const [next] = value as string[];
                if (!next || next === selected) return;
                startTransition(() => {
                    setSelected(next);
                    router.replace(toHref("/command", [["property", next]]), { scroll: false });
                });
            }}
        >
            {properties.map((property) => (
                <ToggleGroupItem key={property.id} value={property.id}>
                    {property.name}
                </ToggleGroupItem>
            ))}
        </ToggleGroup>
    );
}
