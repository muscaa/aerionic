"use client";

import { usePathname } from "next/navigation";
import type { LucideIcon } from "lucide-react";

import type { UrlRoute } from "@shared/routing";
import { Link } from "@/components/link";
import {
    SidebarGroup,
    SidebarGroupContent,
    SidebarGroupLabel,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    useSidebar,
} from "@/components/ui/sidebar";

export interface NavItem {
    title: string;
    to: UrlRoute;
    icon: LucideIcon;
    /** Only active on this exact path, not on the routes nested under it. */
    exact?: boolean;
}

export interface NavMainProps {
    label: string;
    items: readonly NavItem[];
}

export function NavMain({ label, items }: NavMainProps) {
    const pathname = usePathname();
    const { setOpenMobile } = useSidebar();

    return (
        <SidebarGroup>
            <SidebarGroupLabel>{label}</SidebarGroupLabel>
            <SidebarGroupContent>
                <SidebarMenu>
                    {items.map(({ title, to, icon: Icon, exact }) => {
                        const active = exact ? pathname === to : pathname.startsWith(to);
                        return (
                            <SidebarMenuItem key={to}>
                                <SidebarMenuButton
                                    isActive={active}
                                    tooltip={title}
                                    render={(
                                        <Link
                                            to={to}
                                            aria-current={active ? "page" : undefined}
                                            onClick={() => setOpenMobile(false)}
                                        />
                                    )}
                                >
                                    <Icon />
                                    <span>{title}</span>
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                        );
                    })}
                </SidebarMenu>
            </SidebarGroupContent>
        </SidebarGroup>
    );
}
