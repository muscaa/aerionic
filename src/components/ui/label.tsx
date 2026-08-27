"use client"

import * as React from "react"

import { cn } from "@shared/shadcn/utils"

function Label({ className, ...props }: React.ComponentProps<"label">) {
    return (
        <label
            data-slot="label"
            className={cn(
                "flex items-center gap-2 font-mono text-label text-muted-foreground-soft uppercase select-none [&_em]:text-primary [&_em]:not-italic group-data-[disabled=true]:pointer-events-none group-data-[disabled=true]:opacity-50 peer-disabled:cursor-not-allowed peer-disabled:opacity-50 peer-data-[slot=checkbox]:font-sans peer-data-[slot=checkbox]:text-sm peer-data-[slot=checkbox]:tracking-normal peer-data-[slot=checkbox]:text-foreground-soft peer-data-[slot=checkbox]:normal-case peer-data-[slot=radio-group-item]:font-sans peer-data-[slot=radio-group-item]:text-sm peer-data-[slot=radio-group-item]:tracking-normal peer-data-[slot=radio-group-item]:text-foreground-soft peer-data-[slot=radio-group-item]:normal-case peer-data-[slot=switch]:font-sans peer-data-[slot=switch]:text-sm peer-data-[slot=switch]:tracking-normal peer-data-[slot=switch]:text-foreground-soft peer-data-[slot=switch]:normal-case",
                className
            )}
            {...props}
        />
    )
}

export { Label }
