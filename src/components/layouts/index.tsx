import { ArrowRightIcon } from "lucide-react";
import { Link } from "../link";
import {
    Navbar,
} from "../navbar";
import { TextLink } from "../typography";
import { Button } from "../ui/button";
import { NavbarLayout } from "./navbar";
import { CommandFooter, CommandNavbar } from "../command";
import { Logo } from "../logo";
import { AuthHero } from "../sections/auth";
import type { Owner } from "@type/command";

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

export interface CommandNavbarLayoutProps extends LayoutProps {
    owner: Owner;
    activePropertyId: string;
}

/** The owner portal under `/command`: its own navbar and a quiet footer. */
export function CommandNavbarLayout({ owner, activePropertyId, children }: CommandNavbarLayoutProps) {
    return (
        <NavbarLayout
            nav={<CommandNavbar owner={owner} activePropertyId={activePropertyId} />}
            footer={<CommandFooter />}
        >
            {children}
        </NavbarLayout>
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
                        <Button
                            size="lg"
                            render={(
                                <Link to="/contact">
                                    Discuss your site
                                    <ArrowRightIcon data-icon="inline-end" />
                                </Link>
                            )}
                        />
                    )}
                />
            )}
        >
            {props.children}
        </NavbarLayout>
    );
}
