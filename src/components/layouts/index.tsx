import { ArrowRightIcon } from "lucide-react";
import { Link } from "../link";
import {
    Navbar,
} from "../navbar";
import { TextLink } from "../typography";
import { Button } from "../ui/button";
import { NavbarLayout } from "./navbar";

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

/**
 * Shell for the owner portal under `/command`. Its own navbar isn't built yet,
 * so for now this only supplies the scroll container the root layout's
 * `overflow-hidden` body relies on.
 */
export function CommandLayout(props: LayoutProps) {
    return (
        <div className="flex flex-col max-h-full overflow-y-auto">
            {props.children}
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
