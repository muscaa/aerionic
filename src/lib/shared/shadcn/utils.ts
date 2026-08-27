import { clsx, type ClassValue } from "clsx"
import { extendTailwindMerge } from "tailwind-merge"

const twMerge = extendTailwindMerge({
    extend: {
        classGroups: {
            "font-size": [
                {
                    text: [
                        "display",
                        "h1",
                        "h2",
                        "h3",
                        "h4",
                        "lead",
                        "body",
                        "eyebrow",
                        "label",
                    ],
                },
            ],
            shadow: [{ shadow: ["glow", "lift"] }],
            ease: [{ ease: ["brand"] }],
        },
    },
})

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs))
}
