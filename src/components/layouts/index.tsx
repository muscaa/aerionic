import { ArrowRightIcon } from "lucide-react";
import { Link } from "../link";
import {
    Navbar,
} from "../navbar";
import { TextLink } from "../typography";
import { Button } from "../ui/button";
import { NavbarLayout } from "./navbar";
import { CommandFooter, CommandNavbar } from "../command";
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
