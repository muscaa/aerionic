"use client";

import {
    BuildingIcon,
    FolderArchiveIcon,
    LayoutDashboardIcon,
    ListIcon,
    PhoneIcon,
    Settings2Icon,
    SirenIcon,
} from "lucide-react";

import type { Viewer } from "@type/command";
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

// TODO: replace with the real control room line before launch.
const CONTROL_ROOM = { display: "0800 000 0000", tel: "+448000000000" } as const;

const OWNER_NAV = [
    { title: "Overview", to: "/command", icon: LayoutDashboardIcon, exact: true },
    { title: "Incidents", to: "/command/incidents", icon: ListIcon },
    { title: "Evidence", to: "/command/evidence", icon: FolderArchiveIcon },
] as const satisfies readonly NavItem[];

export interface CommandSidebarProps {
    viewer: Viewer;
    /** The owner's selected property; unused for operators, who see every site. */
    activePropertyId?: string;
    /** Incidents open right now, shown beside "Active incidents". */
    liveCount: number;
}

/**
 * The portal's navigation. Owners get their property switcher and pages about
 * their own sites; operators get the workspace console.
 */
export function CommandSidebar({ viewer, activePropertyId, liveCount }: CommandSidebarProps) {
    const operatorNav: NavItem[] = [
        { title: "Overview", to: "/command", icon: LayoutDashboardIcon, exact: true },
        { title: "Active incidents", to: "/command/active", icon: SirenIcon, badge: liveCount },
        { title: "Incidents", to: "/command/incidents", icon: ListIcon },
        { title: "Sites", to: "/command/sites", icon: BuildingIcon },
        { title: "Evidence", to: "/command/evidence", icon: FolderArchiveIcon },
    ];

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
                {viewer.role === "owner" ? (
                    <>
                        <SidebarGroup>
                            <SidebarGroupLabel>Property</SidebarGroupLabel>
                            <SidebarGroupContent>
                                <PropertySwitcher
                                    properties={viewer.user.properties.map(({ id, name, kind }) => ({ id, name, kind }))}
                                    activeId={activePropertyId ?? viewer.user.properties[0].id}
                                />
                            </SidebarGroupContent>
                        </SidebarGroup>
                        <NavMain label="Portal" items={OWNER_NAV} />
                    </>
                ) : (
                    <>
                        <NavMain label="Workspace" items={operatorNav} />
                        <NavMain
                            label="Admin"
                            items={[{ title: "Settings", to: "/command/settings", icon: Settings2Icon }]}
                        />
                    </>
                )}

                {viewer.role === "owner" && (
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
                )}
            </SidebarContent>

            <SidebarFooter className="border-t border-sidebar-border">
                <NavUser viewer={viewer} />
            </SidebarFooter>

            <SidebarRail />
        </Sidebar>
    );
}
