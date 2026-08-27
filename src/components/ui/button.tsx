import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@shared/shadcn/utils"

const buttonVariants = cva(
    "group/button inline-flex shrink-0 items-center justify-center rounded-none border border-transparent bg-clip-padding font-mono text-eyebrow whitespace-nowrap uppercase transition-all duration-300 ease-brand outline-none select-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-3.5 [&_[data-icon=inline-end]]:transition-transform [&_[data-icon=inline-end]]:duration-300 [&_[data-icon=inline-end]]:ease-brand hover:[&_[data-icon=inline-end]]:translate-x-1",
    {
        variants: {
            variant: {
                default: "bg-primary text-primary-foreground hover:bg-primary-hover hover:shadow-glow",
                outline: "border-border bg-foreground/[0.015] text-foreground hover:border-input-hover hover:bg-primary/8 aria-expanded:border-input-hover aria-expanded:bg-primary/8",
                ghost: "text-muted-foreground hover:text-foreground aria-expanded:text-foreground",
                link: "text-accent-foreground hover:text-primary-hover",
            },
            size: {
                default: "h-12 gap-3 px-6 has-data-[icon=inline-end]:pr-5 has-data-[icon=inline-start]:pl-5",
                xs: "h-8 gap-2 px-3.5 has-data-[icon=inline-end]:pr-2.5 has-data-[icon=inline-start]:pl-2.5 [&_svg:not([class*='size-'])]:size-3",
                sm: "h-10 gap-2.5 px-5 has-data-[icon=inline-end]:pr-4 has-data-[icon=inline-start]:pl-4",
                lg: "h-14 gap-3 px-8 has-data-[icon=inline-end]:pr-6 has-data-[icon=inline-start]:pl-6",
                icon: "size-12",
                "icon-xs": "size-8 [&_svg:not([class*='size-'])]:size-3",
                "icon-sm": "size-10",
                "icon-lg": "size-14",
            },
        },
        compoundVariants: [
            {
                variant: "link",
                className:
                    "h-auto gap-2.5 p-0 active:translate-y-0 [&_svg:not([class*='size-'])]:size-3",
            },
            {
                variant: "ghost",
                className: "px-4",
            },
        ],
        defaultVariants: {
            variant: "default",
            size: "default",
        },
    }
)

function Button({
    className,
    variant = "default",
    size = "default",
    render,
    ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
    return (
        <ButtonPrimitive
            data-slot="button"
            render={render}
            nativeButton={!render}
            className={cn(buttonVariants({ variant, size, className }))}
            {...props}
        />
    )
}

export { Button, buttonVariants }
