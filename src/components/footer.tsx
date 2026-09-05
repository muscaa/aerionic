"use client";

import { ArrowRightIcon, ArrowUpIcon } from "lucide-react";

import { Link } from "@/components/link";
import { Logo } from "@/components/logo";
import { TextLink, TextP, TextSpan } from "@/components/typography";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

/**
 * The page scrolls inside NavbarLayout's container rather than the window, and an
 * in-page anchor can't target it, so walk up and scroll whichever ancestor is
 * actually the scroller.
 */
function scrollToTop(event: React.MouseEvent<HTMLElement>) {
    for (
        let el: HTMLElement | null = event.currentTarget;
        el;
        el = el.parentElement
    ) {
        const { overflowY } = getComputedStyle(el);
        const scrolls = overflowY === "auto" || overflowY === "scroll";
        if (scrolls && el.scrollHeight > el.clientHeight) {
            el.scrollTo({ top: 0, behavior: "smooth" });
            return;
        }
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
}

const NAV_COLUMNS = [
    {
        title: "Platform",
        links: [
            { label: "Overview", to: "/" },
            { label: "Solutions", to: "/solutions" },
            { label: "Industries", to: "/industries" },
            { label: "Partners", to: "/partners" },
        ],
    },
    {
        title: "Get started",
        links: [
            { label: "Discuss your site", to: "/contact" },
            { label: "Discuss a partnership", to: "/discovery" },
        ],
    },
] as const;

// TODO: point these at real pages once they exist; they currently land on home.
const LEGAL_LINKS = ["Privacy", "Terms", "Accessibility"] as const;

export function Footer() {
    return (
        <footer className="mt-16 border-t border-border-soft pt-16 lg:mt-24 lg:pt-24">
            <div className="mx-auto w-full max-w-wrap px-6 lg:px-11">
                <div className="grid gap-10 pb-12 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1.8fr)] lg:gap-20 lg:pb-16">
                    <div className="grid content-start gap-5">
                        <Logo render={<Link to="/" aria-label="Aerionic — home" />} />

                        <TextP variant="muted" size="sm" className="max-w-[38ch]">
                            Site security, autonomous aircraft and response teams on one
                            link — so an alarm is confirmed in seconds and answered in
                            minutes.
                        </TextP>

                        <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
                            <Button render={<Link to="/contact" />}>
                                Discuss your site
                                <ArrowRightIcon data-icon="inline-end" />
                            </Button>
                            <Button variant="link" render={<Link to="/discovery" />}>
                                Discuss a partnership
                                <ArrowRightIcon data-icon="inline-end" />
                            </Button>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
                        {NAV_COLUMNS.map(({ title, links }) => (
                            <div key={title} className="grid content-start gap-3.5">
                                <TextSpan
                                    variant="muted-soft"
                                    size="label"
                                    font="mono1"
                                >
                                    {title}
                                </TextSpan>
                                <ul className="grid gap-2.5">
                                    {links.map((link) => (
                                        <li key={link.label}>
                                            <TextLink
                                                to={link.to}
                                                variant="ghost"
                                                size="sm"
                                                className="text-muted-foreground"
                                            >
                                                {link.label}
                                            </TextLink>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ))}

                        <div className="col-span-2 grid content-start gap-3.5 sm:col-span-1">
                            <TextSpan variant="muted-soft" size="label" font="mono1">
                                Contact
                            </TextSpan>
                            <ul className="grid gap-2.5">
                                <li>
                                    <TextLink
                                        href="mailto:stefan@aerionic.co.uk"
                                        variant="ghost"
                                        size="sm"
                                        font="mono2"
                                        className="text-muted-foreground"
                                    >
                                        stefan@aerionic.co.uk
                                    </TextLink>
                                </li>
                                {/* <li>
                                    <TextLink
                                        href="tel:+442079460000"
                                        variant="ghost"
                                        size="sm"
                                        font="mono2"
                                        className="text-muted-foreground"
                                    >
                                        +0000 000 000
                                    </TextLink>
                                </li>
                                <li>
                                    <TextP variant="muted-soft" size="sm">
                                        Unit 4, Blackthorn Works
                                        <br />
                                        London, United Kingdom
                                    </TextP>
                                </li> */}
                            </ul>
                        </div>
                    </div>
                </div>

                <Separator variant="soft" />

                <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-4 pt-6 pb-8">
                    <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
                        {/* <TextSpan variant="muted-soft" size="eyebrow" font="mono2">
                            © 2026 Aerionic Ltd.
                        </TextSpan>
                        <TextSpan variant="muted-soft" size="eyebrow" font="mono2">
                            Registered in England &amp; Wales
                        </TextSpan> */}
                        <TextSpan variant="muted-soft" size="eyebrow" font="mono2">
                            © 2026 Aerionic
                        </TextSpan>
                    </div>

                    <nav aria-label="Legal" className="flex flex-wrap gap-6">
                        {LEGAL_LINKS.map((legal) => (
                            <TextLink
                                key={legal}
                                to="/"
                                variant="ghost"
                                size="eyebrow"
                                font="mono1"
                            >
                                {legal}
                            </TextLink>
                        ))}
                    </nav>

                    <Button variant="outline" size="sm" onClick={scrollToTop}>
                        Back to top
                        <ArrowUpIcon />
                    </Button>
                </div>
            </div>
        </footer>
    );
}
