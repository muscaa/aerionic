import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cn } from "@shared/shadcn/utils";

const MARK = "Λ";
const WORD = "ERIONIC";
const NAME = "Aerionic";
const TAGLINE = "Active aerial security";

export interface LogoWordmarkProps {
    className?: string;
}

export function LogoWordmark({ className }: LogoWordmarkProps) {
    return (
        <span
            data-slot="logo-wordmark"
            className={cn("font-heading text-[21px] leading-none font-semibold tracking-[0.13em] text-foreground uppercase", className)}
        >
            <span aria-hidden="true">
                <span className="text-primary">{MARK}</span>
                {WORD}
            </span>
            <span className="sr-only">{NAME}</span>
        </span>
    );
}

export interface LogoTaglineProps {
    className?: string;
}

export function LogoTagline({ className }: LogoTaglineProps) {
    return (
        <span
            data-slot="logo-tagline"
            className={cn(
                "font-mono text-[8.5px] leading-none tracking-[0.34em] text-muted-foreground-soft uppercase",
                className
            )}
        >
            {TAGLINE}
        </span>
    );
}

export type LogoProps = useRender.ComponentProps<"div"> & {
    tagline?: boolean;
};

export function Logo({ tagline = true, className, render, ...props }: LogoProps) {
    return useRender({
        defaultTagName: "div",
        render,
        props: mergeProps<"div">(
            {
                className: cn(
                    "group/logo flex w-fit flex-col gap-1 leading-none",
                    className
                ),
            },
            props,
            {
                children: (
                    <>
                        <LogoWordmark />
                        {
                            tagline && (
                                <LogoTagline />
                            )
                        }
                    </>
                ),
            }
        ),
    });
}
