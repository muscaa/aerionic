import { cn } from "@shared/shadcn/utils";
import { LogoSmall } from "./logo";
import { Badge } from "./ui/badge";

export interface NavbarRootProps {
    className?: string;
    children?: React.ReactNode;
}

export function NavbarRoot(props: NavbarRootProps) {
    return (
        <nav className={cn("relative flex flex-col justify-center items-center w-full h-16 bg-background border-b z-50 shrink-0", props.className)}>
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
        <div className={cn("flex justify-between items-center max-w-5xl size-full", props.className)}>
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
                        <LogoSmall />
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

export function DashboardNavbar(props: NavbarProps) {
    return (
        <Navbar
            left={(
                <div className="flex items-center gap-4">
                    {
                        props.left ?? (
                            <LogoSmall />
                        )
                    }
                    <Badge variant="green-background" size="lg" className="font-mono uppercase">
                        <div className="size-1.5 mr-2 rounded-full bg-green animate-pulse"></div>
                        £49.99 Property Brief · 30-day access
                    </Badge>
                </div>
            )}
            right={(
                <div className="flex items-center gap-4">
                    <span className="font-mono p6 text-foreground3">Issue <strong className="text-foreground2">Apr 2026</strong></span>
                    <i className="flex justify-center items-center size-8 rounded-full font-heading text-background5 bg-linear-to-tl from-green to-green-medium">S</i>
                </div>
            )}
            className={props.className}
        />
    );
}
