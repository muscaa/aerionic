import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@shared/shadcn/utils"

const badgeVariants = cva(
    "group/badge inline-flex w-fit shrink-0 items-center justify-center gap-2.5 overflow-hidden rounded-none border whitespace-nowrap uppercase transition-all duration-300 ease-brand outline-none focus-visible:ring-2 focus-visible:ring-ring/30 [&>svg]:pointer-events-none [&>svg]:size-3.5!",
    {
        variants: {
            variant: {
                default: "border-accent-foreground/30 bg-primary/12 px-3.5 py-2 font-mono text-label text-accent-foreground supports-backdrop-filter:backdrop-blur-sm",
                success: "border-color2-line bg-color2-background px-3.5 py-2 font-mono text-label text-success",
                warning: "border-color3-line bg-color3-background px-3.5 py-2 font-mono text-label text-warning",
                destructive: "border-color4-line bg-color4-background px-3.5 py-2 font-mono text-label text-destructive",
                outline: "border-border-soft px-2.5 py-1.5 font-mono text-label text-muted-foreground [a&]:hover:border-border [a&]:hover:text-foreground",
                chip: "border-border px-4.5 py-3 text-sm normal-case text-foreground-soft [&>svg]:size-4! [&>svg]:text-primary [a&]:hover:-translate-y-0.5 [a&]:hover:border-input-hover [a&]:hover:bg-primary/6 [a&]:hover:text-foreground",
                ghost: "border-transparent px-0 py-0 font-mono text-label text-muted-foreground-soft [a&]:hover:text-foreground",
            },
        },
        defaultVariants: {
            variant: "default",
        },
    }
)

function Badge({
    className,
    variant = "default",
    render,
    ...props
}: useRender.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
    return useRender({
        defaultTagName: "span",
        props: mergeProps<"span">(
            {
                className: cn(badgeVariants({ variant }), className),
            },
            props
        ),
        render,
        state: {
            slot: "badge",
            variant,
        },
    })
}

export { Badge, badgeVariants }
