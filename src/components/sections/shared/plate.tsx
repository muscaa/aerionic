import type { LucideIcon } from "lucide-react";

import { cn } from "@shared/shadcn/utils";
import { Text } from "@/components/typography";

export interface PlateProps {
    /** Line drawing that fills the frame — see the page-level `*-diagrams` files. */
    diagram?: React.ReactNode;
    /** Fallback when no diagram exists for this slot. */
    icon?: LucideIcon;
    /** Mono caption printed under the frame. */
    caption?: string;
    /** `warning` switches the frame glow to the thermal palette. */
    tone?: "primary" | "warning";
    className?: string;
}

/**
 * The source's `.plate` / `.illus` frame: a graph-paper panel with a soft centre
 * glow, holding a schematic of the site.
 */
export function Plate({
    diagram,
    icon: Icon,
    caption,
    tone = "primary",
    className,
}: PlateProps) {
    return (
        <figure className={cn("grid gap-3", className)}>
            <div
                className={cn(
                    "relative isolate grid aspect-16/10 place-items-center overflow-hidden ring-1 ring-border-soft",
                    "bg-[linear-gradient(180deg,var(--muted),var(--card)),repeating-linear-gradient(0deg,transparent_0_23px,var(--border-soft)_23px_24px),repeating-linear-gradient(90deg,transparent_0_23px,var(--border-soft)_23px_24px)]"
                )}
            >
                <span
                    aria-hidden="true"
                    className={cn(
                        "absolute inset-0 -z-10",
                        tone === "warning"
                            ? "bg-[radial-gradient(70%_60%_at_50%_45%,var(--color3-background),transparent_70%)]"
                            : "bg-[radial-gradient(70%_60%_at_50%_45%,var(--color1-background),transparent_70%)]"
                    )}
                />

                {diagram ??
                    (Icon && (
                        <Icon
                            aria-hidden="true"
                            strokeWidth={1}
                            className={cn(
                                "size-1/3 opacity-90",
                                tone === "warning" ? "text-warning" : "text-primary"
                            )}
                        />
                    ))}
            </div>
            {caption && (
                <Text
                    render={<figcaption />}
                    variant="muted-soft"
                    size="xs"
                    font="mono1"
                >
                    {caption}
                </Text>
            )}
        </figure>
    );
}
