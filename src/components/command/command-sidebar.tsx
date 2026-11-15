"use client";

import { LayoutDashboardIcon, PhoneIcon, SirenIcon } from "lucide-react";

import type { Owner } from "@type/command";
import { Link } from "@/components/link";
import { Logo } from "@/components/logo";
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupContent,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarRail,
} from "@/components/ui/sidebar";
import { NavMain, type NavItem } from "./nav-main";
import { NavUser } from "./nav-user";
import { PropertySwitcher } from "./property-switcher";

const NAV_ITEMS = [
    { title: "Overview", to: "/command", icon: LayoutDashboardIcon, exact: true },
    { title: "Incidents", to: "/command/incidents", icon: SirenIcon },
] as const satisfies readonly NavItem[];

// TODO: replace with the real control room line before launch.
const CONTROL_ROOM = { display: "0800 000 0000", tel: "+448000000000" } as const;

export interface CommandSidebarProps {
    owner: Owner;
    activePropertyId: string;
}

/**
 * The portal's navigation: brand, the property everything is scoped to, the
 * pages, the control room line, and the signed-in owner.
 */
export function CommandSidebar({ owner, activePropertyId }: CommandSidebarProps) {
    return (
        <Sidebar collapsible="icon">
            {/* same height as the page's top bar, so their bottom edges line up */}
            <SidebarHeader className="h-14 justify-center border-b border-sidebar-border px-4 group-data-[collapsible=icon]:px-2">
                <Logo
                    className="group-data-[collapsible=icon]:hidden"
                    render={<Link to="/command" aria-label="Aerionic — overview" />}
                />
                <Link
                    to="/command"
                    aria-label="Aerionic — overview"
                    className="hidden size-8 place-items-center font-heading text-xl leading-none font-semibold text-primary group-data-[collapsible=icon]:grid"
                >
                    Λ
                </Link>
            </SidebarHeader>

            <SidebarContent>
                <SidebarGroup>
                    <SidebarGroupLabel>Property</SidebarGroupLabel>
                    <SidebarGroupContent>
                        <PropertySwitcher
                            properties={owner.properties.map(({ id, name, kind }) => ({ id, name, kind }))}
                            activeId={activePropertyId}
                        />
                    </SidebarGroupContent>
                </SidebarGroup>

                <NavMain label="Portal" items={NAV_ITEMS} />

                <SidebarGroup className="mt-auto">
                    <SidebarGroupContent>
                        <SidebarMenu>
                            <SidebarMenuItem>
                                <SidebarMenuButton
                                    size="lg"
                                    tooltip={`Control room · ${CONTROL_ROOM.display}`}
                                    render={<Link href={`tel:${CONTROL_ROOM.tel}`} />}
                                >
                                    <PhoneIcon />
                                    <span className="grid gap-0.5 leading-tight">
                                        <span>Control room</span>
                                        <span className="font-mono text-label text-muted-foreground-soft">
                                            {CONTROL_ROOM.display}
                                        </span>
                                    </span>
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                        </SidebarMenu>
                    </SidebarGroupContent>
                </SidebarGroup>
            </SidebarContent>

            <SidebarFooter className="border-t border-sidebar-border">
                <NavUser name={owner.name} email={owner.email} />
            </SidebarFooter>

            <SidebarRail />
        </Sidebar>
    );
}
