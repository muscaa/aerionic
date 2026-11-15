"use client";

import { useOptimistic, useTransition } from "react";
import { ChevronsUpDownIcon, WarehouseIcon } from "lucide-react";

import { selectProperty } from "@/actions/command";
import { cn } from "@shared/shadcn/utils";
import type { Property } from "@type/command";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuLabel,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    useSidebar,
} from "@/components/ui/sidebar";
import { TextSpan } from "@/components/typography";

export type PropertyOption = Pick<Property, "id" | "name" | "kind">;

export interface PropertySwitcherProps {
    properties: readonly PropertyOption[];
    activeId: string;
}

/**
 * Picks which property the whole portal shows. The trigger shows the new name
 * straight away while the server re-renders the page for it.
 */
export function PropertySwitcher({ properties, activeId }: PropertySwitcherProps) {
    const { isMobile } = useSidebar();
    const [isPending, startTransition] = useTransition();
    const [selected, setSelected] = useOptimistic(activeId);
    const active = properties.find((p) => p.id === selected) ?? properties[0];

    return (
        <SidebarMenu>
            <SidebarMenuItem>
                <DropdownMenu>
                    <DropdownMenuTrigger
                        render={<SidebarMenuButton size="lg" variant="outline" />}
                        aria-label={`Property: ${active.name}. Change property`}
                    >
                        <span className="grid size-8 shrink-0 place-items-center border border-color1-line bg-color1-background">
                            <WarehouseIcon className="text-accent-foreground!" />
                        </span>
                        <span className={cn("grid min-w-0 flex-1 gap-0.5 leading-tight", isPending && "opacity-60")}>
                            <span className="truncate text-foreground">{active.name}</span>
                            <TextSpan variant="muted-soft" size="xs" font="mono1" className="truncate">
                                {active.kind}
                            </TextSpan>
                        </span>
                        <ChevronsUpDownIcon className="ml-auto" />
                    </DropdownMenuTrigger>

                    <DropdownMenuContent
                        side={isMobile ? "bottom" : "right"}
                        align="start"
                        sideOffset={8}
                        className="w-auto min-w-64"
                    >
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
            </SidebarMenuItem>
        </SidebarMenu>
    );
}
