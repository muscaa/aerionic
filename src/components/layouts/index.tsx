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
                    middle={(
                        <div className="flex items-center gap-8">
                            <TextLink to="/" variant="ghost" size="eyebrow" font="mono1">Overview</TextLink>
                            <TextLink to="/solutions" variant="ghost" size="eyebrow" font="mono1">Solutions</TextLink>
                            <TextLink to="/industries" variant="ghost" size="eyebrow" font="mono1">Industries</TextLink>
                            <TextLink to="/partners" variant="ghost" size="eyebrow" font="mono1">Partners</TextLink>
                        </div>
                    )}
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
