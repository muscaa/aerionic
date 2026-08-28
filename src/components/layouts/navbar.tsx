"use client";

import { Footer } from "@/components/footer";
import { Navbar } from "@/components/navbar";
import { cn } from "@shared/shadcn/utils";

export interface NavbarLayoutProps {
    children: React.ReactNode;
    nav?: React.ReactNode;
    footer?: React.ReactNode;
    className?: string;
}

export function NavbarLayout(props: NavbarLayoutProps) {
    return (
        <>
            {
                props.nav ?? (
                    <Navbar />
                )
            }
            <div className={cn("flex flex-col max-h-full overflow-y-auto", props.className)}>
                {props.children}
                {
                    props.footer ?? (
                        <Footer />
                    )
                }
            </div>
        </>
    );
}
