import { cn } from "@shared/shadcn/utils";
import { cva, VariantProps } from "class-variance-authority";

const mainVariants = cva(
    "flex flex-col shrink-0",
    {
        variants: {
            size: {
                navbar: "min-h-screen-no-nav",
                screen: "min-h-screen",
            },
            align: {
                none: "",
                center: "justify-center items-center",
            },
        },
        defaultVariants: {
            size: "navbar",
            align: "none",
        },
    }
)

type Props = React.ComponentProps<"main"> & VariantProps<typeof mainVariants>;

export function Main({
    className,
    size = "navbar",
    align = "none",
    ...props
}: Props) {
    return (
        <main
            className={cn(mainVariants({ size, align, className }))}
            {...props}
        />
    );
}
