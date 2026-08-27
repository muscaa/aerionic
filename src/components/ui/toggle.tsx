"use client"

import { Toggle as TogglePrimitive } from "@base-ui/react/toggle"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@shared/shadcn/utils"

const toggleVariants = cva(
    "group/toggle inline-flex items-center justify-center gap-2.5 rounded-none border border-transparent font-mono text-eyebrow whitespace-nowrap uppercase transition-colors duration-300 ease-brand text-muted-foreground outline-none hover:text-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-3.5",
    {
        variants: {
            variant: {
                default: "hover:bg-primary/6 aria-pressed:bg-accent aria-pressed:text-foreground",
                outline: "border-border hover:border-input-hover aria-pressed:border-color1-line aria-pressed:bg-color1-background aria-pressed:text-foreground",
                warning: "border-border hover:border-input-hover aria-pressed:border-color3-line aria-pressed:bg-color3-background aria-pressed:text-foreground",
            },
            size: {
                default: "h-10 px-4 has-data-[icon=inline-end]:pr-3 has-data-[icon=inline-start]:pl-3",
                sm: "h-9 px-3.5 has-data-[icon=inline-end]:pr-2.5 has-data-[icon=inline-start]:pl-2.5",
                lg: "h-12 px-6 has-data-[icon=inline-end]:pr-5 has-data-[icon=inline-start]:pl-5",
            },
        },
        defaultVariants: {
            variant: "default",
            size: "default",
        },
    }
)

function Toggle({
    className,
    variant = "default",
    size = "default",
    ...props
}: TogglePrimitive.Props & VariantProps<typeof toggleVariants>) {
    return (
        <TogglePrimitive
            data-slot="toggle"
            className={cn(toggleVariants({ variant, size, className }))}
            {...props}
        />
    )
}

export { Toggle, toggleVariants }
