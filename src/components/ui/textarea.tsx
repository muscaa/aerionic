import * as React from "react"

import { cn } from "@shared/shadcn/utils"

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
    return (
        <textarea
            data-slot="textarea"
            className={cn(
                "flex field-sizing-content min-h-30 w-full resize-y rounded-none border border-input bg-input-background px-3.5 py-3 text-base leading-relaxed text-foreground transition-colors duration-300 ease-brand outline-none placeholder:text-muted-foreground-soft hover:border-input-hover focus-visible:border-primary focus-visible:bg-primary/8 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive md:text-sm",
                className
            )}
            {...props}
        />
    )
}

export { Textarea }
