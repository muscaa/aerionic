import * as React from "react"
import { Input as InputPrimitive } from "@base-ui/react/input"

import { cn } from "@shared/shadcn/utils"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
    return (
        <InputPrimitive
            type={type}
            data-slot="input"
            className={cn(
                "h-12 w-full min-w-0 rounded-none border border-input bg-input-background px-3.5 py-3 text-base text-foreground transition-colors duration-300 ease-brand outline-none file:inline-flex file:h-7 file:border-0 file:bg-transparent file:font-mono file:text-label file:uppercase file:text-accent-foreground placeholder:text-muted-foreground-soft hover:border-input-hover focus-visible:border-primary focus-visible:bg-primary/8 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive md:text-sm",
                className
            )}
            {...props}
        />
    )
}

export { Input }
