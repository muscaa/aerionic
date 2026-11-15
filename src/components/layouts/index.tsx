import { ArrowRightIcon, LogInIcon } from "lucide-react";
import { Link } from "../link";
import {
    Navbar,
} from "../navbar";
import { TextLink } from "../typography";
import { Button } from "../ui/button";
import { NavbarLayout } from "./navbar";
import { CommandSidebar, CommandSiteHeader } from "../command";
import { SidebarInset, SidebarProvider } from "../ui/sidebar";
import { Logo } from "../logo";
import { AuthHero } from "../sections/auth";
import type { Viewer } from "@type/command";

export interface LayoutProps {
    children: React.ReactNode;
}

export function BaseLayout(props: LayoutProps) {
    return (
        <>
            {props.children}
        </>
    );
}

export { NavbarLayout }

export interface CommandSidebarLayoutProps extends LayoutProps {
    viewer: Viewer;
    /** The owner's selected property; operators see every site. */
    activePropertyId?: string;
    /** Incidents open right now, badged in the sidebar. */
    liveCount: number;
    /** From the sidebar's own cookie, so a collapsed sidebar stays collapsed on reload. */
    sidebarOpen: boolean;
}

/**
 * The owner portal under `/command`: a collapsible sidebar, and the page
 * scrolling beside it under a sticky top bar.
 */
export function CommandSidebarLayout({ viewer, activePropertyId, liveCount, sidebarOpen, children }: CommandSidebarLayoutProps) {
    return (
        <SidebarProvider
            defaultOpen={sidebarOpen}
            // 2rem wider than shadcn's default so full property names fit the switcher
            style={{ "--sidebar-width": "18rem" } as React.CSSProperties}
            className="h-svh min-h-0"
        >
            <CommandSidebar viewer={viewer} activePropertyId={activePropertyId} liveCount={liveCount} />
            <SidebarInset className="min-h-0 overflow-y-auto">
                <CommandSiteHeader />
                <div className="flex w-full flex-1 flex-col gap-8 px-4 py-6 md:px-8 md:py-8">
                    {children}
                </div>
            </SidebarInset>
        </SidebarProvider>
    );
}

/**
 * Sign-in and sign-up: the hero photograph on the left, the form scrolling on
 * the right. Under `lg` the hero drops away and the logo moves above the form.
 */
export function AuthLayout(props: LayoutProps) {
    return (
        <div className="grid min-h-0 flex-1 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
            <AuthHero className="max-lg:hidden" />

            <div className="flex min-h-0 flex-col overflow-y-auto">
                <div className="px-6 pt-6 lg:hidden">
                    <Logo render={<Link to="/" aria-label="Aerionic — home" />} />
                </div>
                <main className="grid flex-1 place-items-center px-6 py-12 lg:px-11">
                    {props.children}
                </main>
            </div>
        </div>
    );
}

export function DefaultNavbarLayout(props: LayoutProps) {
    return (
        <NavbarLayout
            nav={(
                <Navbar
                    right={(
                        <>
                            {/* TODO: once auth exists, /command redirects signed-out visitors to /login */}
                            <Button
                                variant="outline"
                                size="lg"
                                aria-label="Owner portal"
                                className="lg:max-xl:w-14 lg:max-xl:px-0 lg:max-xl:has-data-[icon=inline-start]:pl-0"
                                render={(
                                    <Link to="/command">
                                        <LogInIcon data-icon="inline-start" />
                                        {/* icon-only between lg and xl, where the bar runs out of room */}
                                        <span className="lg:max-xl:sr-only">Owner portal</span>
                                    </Link>
                                )}
                            />
                            <Button
                                size="lg"
                                render={(
                                    <Link to="/contact">
                                        Discuss your site
                                        <ArrowRightIcon data-icon="inline-end" />
                                    </Link>
                                )}
                            />
                        </>
                    )}
                />
            )}
        >
            {props.children}
        </NavbarLayout>
    );
}
