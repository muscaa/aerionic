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
