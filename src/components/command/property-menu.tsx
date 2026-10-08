"use client";

import { useOptimistic, useTransition } from "react";
import { ChevronsUpDownIcon, MapPinIcon } from "lucide-react";

import { selectProperty } from "@/actions/command";
import { cn } from "@shared/shadcn/utils";
import type { Property } from "@type/command";
import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuLabel,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { TextSpan } from "@/components/typography";

export type PropertyOption = Pick<Property, "id" | "name" | "kind">;

export interface PropertyMenuProps {
    properties: readonly PropertyOption[];
    activeId: string;
    className?: string;
}

/**
 * Picks which property the whole portal shows. The trigger shows the new name
 * straight away while the server re-renders the page for it.
 */
export function PropertyMenu({ properties, activeId, className }: PropertyMenuProps) {
    const [isPending, startTransition] = useTransition();
    const [selected, setSelected] = useOptimistic(activeId);
    const active = properties.find((p) => p.id === selected) ?? properties[0];

    return (
        <DropdownMenu>
            <DropdownMenuTrigger
                aria-label={`Property: ${active.name}. Change property`}
                render={(
                    <Button
                        variant="outline"
                        size="sm"
                        className={cn("max-w-72 xl:max-w-none max-sm:size-10 max-sm:px-0", className)}
                    />
                )}
            >
                <MapPinIcon className="text-primary" />
                <span className={cn("truncate max-sm:hidden", isPending && "opacity-60")}>
                    {active.name}
                </span>
                <ChevronsUpDownIcon className="text-muted-foreground-soft max-sm:hidden" />
            </DropdownMenuTrigger>

            <DropdownMenuContent align="end" className="w-auto min-w-72">
                <DropdownMenuGroup>
                    <DropdownMenuLabel>Your properties</DropdownMenuLabel>
                    <DropdownMenuRadioGroup
                        value={selected}
                        onValueChange={(value: string) => {
                            if (value === selected) return;
                            startTransition(async () => {
                                setSelected(value);
                                await selectProperty(value);
                            });
                        }}
                    >
                        {properties.map((property) => (
                            <DropdownMenuRadioItem key={property.id} value={property.id}>
                                <span className="grid gap-0.5">
                                    <span>{property.name}</span>
                                    <TextSpan variant="muted-soft" size="label" font="mono1">
                                        {property.kind}
                                    </TextSpan>
                                </span>
                            </DropdownMenuRadioItem>
                        ))}
                    </DropdownMenuRadioGroup>
                </DropdownMenuGroup>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
