import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@shared/shadcn/utils";

const sectionVariants = cva("mx-auto w-full max-w-wrap px-6 lg:px-11", {
    variants: {
        spacing: {
            default: "py-20 lg:py-32",
            half: "py-12 lg:py-20",
            /** Pairs with a preceding section that already carries the gap. */
            tight: "pt-0 pb-12 lg:pb-20",
            none: "",
        },
    },
    defaultVariants: {
        spacing: "default",
    },
});

type SectionProps = React.ComponentProps<"section"> &
    VariantProps<typeof sectionVariants>;

/** The source's `.section > .wrap` pairing: centred 1220px column with vertical rhythm. */
export function Section({ className, spacing, ...props }: SectionProps) {
    return (
        <section className={cn(sectionVariants({ spacing, className }))} {...props} />
    );
}
