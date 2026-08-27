import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@shared/shadcn/utils"

const cardVariants = cva(
    "group/card flex flex-col gap-(--card-spacing) overflow-hidden rounded-none bg-card py-(--card-spacing) text-sm text-card-foreground ring-1 ring-border-soft [--card-spacing:--spacing(8)] has-[>img:first-child]:pt-0 data-[size=sm]:[--card-spacing:--spacing(5)] *:[img:first-child]:rounded-none *:[img:last-child]:rounded-none",
    {
        variants: {
            variant: {
                default: "",
                interactive:
                    "transition-colors duration-300 ease-brand hover:bg-secondary hover:ring-border",
                /** `.formwrap` — 280px disc off the top-left, 165deg panel wash. */
                glow: "relative isolate bg-linear-165 from-muted/95 to-card/95 ring-border before:pointer-events-none before:absolute before:-top-17.5 before:-left-17.5 before:-z-10 before:size-70 before:rounded-full before:bg-[radial-gradient(circle,var(--color1-background),transparent_66%)] before:content-['']",
                /** `.cta` — larger 340px disc off the top-right, 120deg panel wash. */
                "glow-end":
                    "relative isolate bg-linear-120 from-muted/95 to-card/90 ring-border before:pointer-events-none before:absolute before:-top-22.5 before:-right-22.5 before:-z-10 before:size-85 before:rounded-full before:bg-[radial-gradient(circle,var(--color1-background),transparent_65%)] before:content-['']",
            },
        },
        defaultVariants: {
            variant: "default",
        },
    }
)

function Card({
    className,
    size = "default",
    variant = "default",
    ...props
}: React.ComponentProps<"div"> &
    VariantProps<typeof cardVariants> & { size?: "default" | "sm" }) {
    return (
        <div
            data-slot="card"
            data-size={size}
            className={cn(cardVariants({ variant, className }))}
            {...props}
        />
    )
}

function CardHeader({ className, ...props }: React.ComponentProps<"div">) {
    return (
        <div
            data-slot="card-header"
            className={cn(
                "group/card-header @container/card-header grid auto-rows-min items-start gap-2.5 rounded-none px-(--card-spacing) has-data-[slot=card-action]:grid-cols-[1fr_auto] has-data-[slot=card-description]:grid-rows-[auto_auto] [.border-b]:pb-(--card-spacing)",
                className
            )}
            {...props}
        />
    )
}

function CardTitle({ className, ...props }: React.ComponentProps<"div">) {
    return (
        <div
            data-slot="card-title"
            className={cn("font-heading text-h4 text-foreground", className)}
            {...props}
        />
    )
}

function CardDescription({ className, ...props }: React.ComponentProps<"div">) {
    return (
        <div
            data-slot="card-description"
            className={cn("text-sm leading-relaxed text-muted-foreground", className)}
            {...props}
        />
    )
}

function CardAction({ className, ...props }: React.ComponentProps<"div">) {
    return (
        <div
            data-slot="card-action"
            className={cn(
                "col-start-2 row-span-2 row-start-1 self-start justify-self-end",
                className
            )}
            {...props}
        />
    )
}

function CardContent({ className, ...props }: React.ComponentProps<"div">) {
    return (
        <div
            data-slot="card-content"
            className={cn("px-(--card-spacing)", className)}
            {...props}
        />
    )
}

function CardFooter({ className, ...props }: React.ComponentProps<"div">) {
    return (
        <div
            data-slot="card-footer"
            className={cn(
                "flex items-center px-(--card-spacing) [.border-t]:pt-(--card-spacing)",
                className
            )}
            {...props}
        />
    )
}

export {
    Card,
    CardHeader,
    CardFooter,
    CardTitle,
    CardAction,
    CardDescription,
    CardContent,
    cardVariants,
}
