"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { ArrowRightIcon } from "lucide-react";

import { cn } from "@shared/shadcn/utils";
import type { UrlRoute } from "@shared/routing";
import type { Single } from "@type/utils";
import { Logo } from "./logo";
import { Link } from "./link";
import { TextLink } from "./typography";
import { Button } from "./ui/button";

export type NavLink = {
    label: string;
    /** Only active on this exact path, not on the routes nested under it. */
    exact?: boolean;
} & Single<{ to: UrlRoute; href: string }>;

/** Shared by the desktop row and the collapsing panel, so they can't drift. */
export const NAV_LINKS = [
    { label: "Overview", to: "/", exact: true },
    { label: "Solutions", to: "/solutions" },
    { label: "Industries", to: "/industries" },
    { label: "Partners", to: "/partners" },
] as const satisfies readonly NavLink[];

const MENU_ID = "navbar-menu";

function useIsActive() {
    const pathname = usePathname();
    return ({ to, href, exact }: NavLink) => {
        const path = to ?? href;
        return exact ? pathname === path : pathname.startsWith(path);
    };
}

/** The destination props `TextLink` takes, without the label or match rules. */
function linkProps(link: NavLink): Single<{ to: UrlRoute; href: string }> {
    return link.to !== undefined ? { to: link.to } : { href: link.href };
}

export interface NavbarRootProps {
    className?: string;
    children?: React.ReactNode;
}

export function NavbarRoot(props: NavbarRootProps) {
    return (
        <nav className={cn("relative flex flex-col justify-center items-center w-full h-18.5 bg-background/80 supports-backdrop-filter:backdrop-blur-md border-b border-border-soft z-50 shrink-0", props.className)}>
            {props.children}
        </nav>
    );
}

export interface NavbarContentProps {
    className?: string;
    children?: React.ReactNode;
}

export function NavbarContent(props: NavbarContentProps) {
    return (
        <div className={cn("flex justify-between items-center gap-4 w-full max-w-wrap px-6 lg:px-11 size-full", props.className)}>
            {props.children}
        </div>
    );
}

/** Horizontal links; the panel below takes over under `lg`. */
function NavbarLinks({ links }: { links: readonly NavLink[] }) {
    const isActive = useIsActive();

    return (
        <div className="flex items-center gap-8">
            {links.map((link) => (
                <TextLink
                    key={link.label}
                    {...linkProps(link)}
                    variant="ghost"
                    size="eyebrow"
                    font="mono1"
                    className={cn(
                        "relative py-2",
                        isActive(link) &&
                            "text-foreground after:absolute after:inset-x-0 after:bottom-0 after:h-px after:bg-primary"
                    )}
                >
                    {link.label}
                </TextLink>
            ))}
        </div>
    );
}

/** The source's `.burger`: a 40px bordered square holding three hairlines. */
function BurgerButton({
    open,
    onToggle,
}: {
    open: boolean;
    onToggle: () => void;
}) {
    return (
        <button
            type="button"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls={MENU_ID}
            onClick={onToggle}
            className="grid size-10 place-items-center border border-border bg-foreground/[0.015] transition-colors duration-300 ease-brand hover:border-input-hover lg:hidden"
        >
            <span
                aria-hidden="true"
                className="relative block h-px w-4 bg-foreground before:absolute before:left-0 before:-top-1.5 before:h-px before:w-4 before:bg-foreground before:content-[''] after:absolute after:left-0 after:top-1.5 after:h-px after:w-4 after:bg-foreground after:content-['']"
            />
        </button>
    );
}

/**
 * The source's mobile `.nav__links`: a panel pinned under the bar that animates
 * its own max-height open. Not a dialog — no overlay, no focus trap, and the
 * page behind it stays exactly where it was.
 */
function NavbarMenuPanel({
    links,
    open,
    onNavigate,
}: {
    links: readonly NavLink[];
    open: boolean;
    onNavigate: () => void;
}) {
    const isActive = useIsActive();

    return (
        <div
            id={MENU_ID}
            inert={!open}
            className={cn(
                "absolute inset-x-0 top-full overflow-hidden bg-card transition-[max-height] duration-400 ease-brand lg:hidden",
                open ? "max-h-96 border-b border-border" : "max-h-0"
            )}
        >
            <div className="flex flex-col py-2">
                {links.map((link) => (
                    <TextLink
                        key={link.label}
                        {...linkProps(link)}
                        variant="ghost"
                        size="eyebrow"
                        font="mono1"
                        onClick={onNavigate}
                        className={cn(
                            "relative px-6 py-4",
                            isActive(link) &&
                                "text-foreground after:absolute after:bottom-2.5 after:left-6 after:h-px after:w-4.5 after:bg-primary"
                        )}
                    >
                        {link.label}
                    </TextLink>
                ))}
            </div>
        </div>
    );
}

export interface NavbarProps {
    left?: React.ReactNode;
    middle?: React.ReactNode;
    /** Folds away under `lg`, like the links. */
    right?: React.ReactNode;
    /** Stays beside the burger at every width — for controls with no place in the panel. */
    controls?: React.ReactNode;
    /** Feeds both the desktop row and the mobile panel; defaults to the marketing links. */
    links?: readonly NavLink[];
    /**
     * `center` spreads logo, links and controls apart; `start` sets the links
     * beside the logo, so controls that change width don't shift them.
     */
    linksAlign?: "center" | "start";
    className?: string;
}

export function Navbar(props: NavbarProps) {
    const links = props.links ?? NAV_LINKS;
    const [open, setOpen] = useState(false);
    const pathname = usePathname();
    const [openedAt, setOpenedAt] = useState(pathname);

    // Collapse on any route change, including browser back/forward. Adjusting
    // state during render rather than in an effect avoids rendering the open
    // panel for a frame on the new page.
    if (pathname !== openedAt) {
        setOpenedAt(pathname);
        setOpen(false);
    }

    return (
        <NavbarRoot>
            <NavbarContent className={props.className}>
                <div className={cn("contents", props.linksAlign === "start" && "flex items-center gap-14")}>
                    {
                        props.left ?? (
                            <Logo
                                render={(
                                    <Link to="/" aria-label="Aerionic — home" />
                                )}
                            />
                        )
                    }

                    {/* Both slots fold into the panel under `lg`. */}
                    <div className="max-lg:hidden">
                        {props.middle ?? <NavbarLinks links={links} />}
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    {props.right && (
                        <div className="max-lg:hidden">{props.right}</div>
                    )}
                    {props.controls}
                    <BurgerButton open={open} onToggle={() => setOpen((v) => !v)} />
                </div>
            </NavbarContent>

            <NavbarMenuPanel
                links={links}
                open={open}
                onNavigate={() => setOpen(false)}
            />
        </NavbarRoot>
    );
}
