import { ArrowRightIcon, UserIcon } from "lucide-react";
import { Link } from "../link";
import {
    Navbar,
} from "../navbar";
import { Button } from "../ui/button";
import { NavbarLayout } from "./navbar";
import { CommandSidebar, CommandSiteHeader } from "../command";
import { SidebarInset, SidebarProvider } from "../ui/sidebar";
import { Toaster } from "../ui/sonner";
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
            {/* top right, under the header: bottom right would cover sticky save bars */}
            <Toaster position="top-right" offset={{ top: 72 }} mobileOffset={{ top: 64 }} />
        </SidebarProvider>
    );
}

/**
 * Sign-in and sign-up: the hero photograph on the left, the form scrolling on
 * the right. Under `lg` the hero drops away and the logo moves above the form.
 */
export function AuthLayout(props: LayoutProps) {
    return (
        // sign-in belongs to the marketing site's look, so it stays dark too
        <div className="theme-dark grid min-h-0 flex-1 bg-background lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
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
        <div className="theme-dark flex min-h-0 flex-1 flex-col bg-background">
            <NavbarLayout
                nav={(
                    <Navbar
                        right={(
                            <>
                                <Button
                                    variant="outline"
                                    size="icon-lg"
                                    aria-label="Owner portal"
                                    title="Owner portal"
                                    render={(
                                        <Link to="/command">
                                            <UserIcon />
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
        </div>
    );
}
