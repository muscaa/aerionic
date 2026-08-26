import { SidebarLayout } from "./sidebar";
import {
    Navbar,
    DashboardNavbar,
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

export { SidebarLayout, NavbarLayout }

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

export function DashboardNavbarLayout(props: LayoutProps) {
    return (
        <NavbarLayout
            nav={(
                <DashboardNavbar />
            )}
        >
            {props.children}
        </NavbarLayout>
    );
}
