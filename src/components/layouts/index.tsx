import {
    Navbar,
} from "../navbar";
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
                <Navbar />
            )}
        >
            {props.children}
        </NavbarLayout>
    );
}
