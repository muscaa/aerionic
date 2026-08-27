import { cn } from "@shared/shadcn/utils";
import { Logo } from "./logo";
import { Link } from "./link";

export interface NavbarRootProps {
    className?: string;
    children?: React.ReactNode;
}

export function NavbarRoot(props: NavbarRootProps) {
    return (
        <nav className={cn("relative flex flex-col justify-center items-center w-full h-18.5 bg-background border-b border-border-soft z-50 shrink-0", props.className)}>
            {props.children}
        </nav>
    );
}

export interface NavbarContentProps {
    className?: string;
    children?: React.ReactNode;
}

export function NavbarContent(props: NavbarContentProps) {
    return (
        <div className={cn("flex justify-between items-center max-w-6xl size-full", props.className)}>
            {props.children}
        </div>
    );
}

export interface NavbarProps {
    left?: React.ReactNode;
    middle?: React.ReactNode;
    right?: React.ReactNode;
    className?: string;
}

export function Navbar(props: NavbarProps) {
    return (
        <NavbarRoot>
            <NavbarContent className={props.className}>
                {
                    props.left ?? (
                        <Logo
                            render={(
                                <Link to="/" />
                            )}
                        />
                    )
                }
                {
                    props.middle ?? (
                        <div />
                    )
                }
                {
                    props.right ?? (
                        <div />
                    )
                }
            </NavbarContent>
        </NavbarRoot>
    );
}
