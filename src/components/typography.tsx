"use client";

import {
    cva,
    VariantProps,
} from "class-variance-authority";
import { cn } from "@shared/shadcn/utils";
import { useRender } from "@base-ui/react/use-render";
import { mergeProps } from "@base-ui/react/merge-props";
import { Link, LinkProps } from "./link";

export const textVariants = cva(
    "group/text items-center outline-none transition-colors duration-300 ease-brand focus-visible:ring-2 focus-visible:ring-ring/30 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 [&_[data-icon=inline-end]]:transition-transform [&_[data-icon=inline-end]]:duration-300 [&_[data-icon=inline-end]]:ease-brand hover:[&_[data-icon=inline-end]]:translate-x-1",
    {
        variants: {
            variant: {
                default: "",
                foreground: "text-foreground",
                "foreground-soft": "text-foreground-soft",
                muted: "text-muted-foreground",
                "muted-soft": "text-muted-foreground-soft",
                accent: "text-accent-foreground",
                primary: "text-primary-foreground",
                color1: "text-color1",
                success: "text-success",
                warning: "text-warning",
                destructive: "text-destructive",
                eyebrow: "flex items-center gap-3.5 text-accent-foreground before:h-px before:w-6.5 before:flex-none before:bg-primary before:content-['']",
                "eyebrow-plain": "flex items-center gap-3.5 text-muted-foreground-soft before:h-px before:w-6.5 before:flex-none before:bg-border before:content-['']",
                link: "text-accent-foreground hover:text-primary-hover",
                ghost: "text-muted-foreground-soft hover:text-foreground",
                underline: "text-accent-foreground underline underline-offset-4 hover:text-primary-hover",
            },
            size: {
                default: "",
                display: "text-display text-pretty",
                h1: "text-h1 text-balance",
                h2: "text-h2 text-balance",
                h3: "text-h3 text-balance",
                h4: "text-h4 text-balance",
                lead: "text-lead max-w-[56ch] text-pretty",
                body: "text-body",
                sm: "text-sm",
                eyebrow: "text-eyebrow",
                label: "text-label",
                xs: "text-xs",
            },
            font: {
                default: "",
                sans: "font-sans",
                mono1: "font-mono uppercase",
                mono2: "font-mono",
                heading1: "font-heading uppercase",
                heading2: "font-heading",
            },
        },
        defaultVariants: {
            variant: "default",
            size: "default",
            font: "default",
        },
    }
);

type Props = useRender.ComponentProps<"div"> & VariantProps<typeof textVariants>;

export function Text({
    variant = "default",
    size = "default",
    font = "default",
    render,
    className,
    ...props
}: Props) {
    const element = useRender({
        defaultTagName: "div",
        render,
        props: mergeProps<"div">({ className: cn(textVariants({ variant, size, font, className })) }, props),
    });

    return element;
}

export function TextSpan({
    variant = "default",
    size = "default",
    font = "default",
    ...props
}: Props) {
    return (
        <Text
            {...props}
            variant={variant}
            size={size}
            font={font}
            render={<span />}
        />
    );
}

export function TextP({
    variant = "default",
    size = "default",
    font = "default",
    ...props
}: Props) {
    return (
        <Text
            {...props}
            variant={variant}
            size={size}
            font={font}
            render={<p />}
        />
    );
}

export function TextLink({
    to,
    href,
    searchParams,
    variant = "link",
    size = "default",
    font = "default",
    ...props
}: Props & LinkProps) {
    return (
        <Text
            {...props}
            variant={variant}
            size={size}
            font={font}
            render={<Link href={to ?? href} searchParams={searchParams} />}
        />
    );
}

export function TextH1({
    variant = "default",
    size = "h1",
    font = "heading1",
    ...props
}: Props) {
    return (
        <Text
            {...props}
            variant={variant}
            size={size}
            font={font}
            render={<h1 />}
        />
    );
}

export function TextH2({
    variant = "default",
    size = "h2",
    font = "heading1",
    ...props
}: Props) {
    return (
        <Text
            {...props}
            variant={variant}
            size={size}
            font={font}
            render={<h2 />}
        />
    );
}

export function TextH3({
    variant = "default",
    size = "h3",
    font = "heading2",
    ...props
}: Props) {
    return (
        <Text
            {...props}
            variant={variant}
            size={size}
            font={font}
            render={<h3 />}
        />
    );
}

export function TextH4({
    variant = "default",
    size = "h4",
    font = "heading2",
    ...props
}: Props) {
    return (
        <Text
            {...props}
            variant={variant}
            size={size}
            font={font}
            render={<h4 />}
        />
    );
}

export function TextH5({
    variant = "default",
    size = "label",
    font = "mono1",
    ...props
}: Props) {
    return (
        <Text
            {...props}
            variant={variant}
            size={size}
            font={font}
            render={<h5 />}
        />
    );
}

export function TextH6({
    variant = "default",
    size = "label",
    font = "mono2",
    ...props
}: Props) {
    return (
        <Text
            {...props}
            variant={variant}
            size={size}
            font={font}
            render={<h6 />}
        />
    );
}
