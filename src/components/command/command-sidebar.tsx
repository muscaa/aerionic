"use client";

import {
    BuildingIcon,
    FolderArchiveIcon,
    LayoutDashboardIcon,
    ListIcon,
    PhoneIcon,
    Settings2Icon,
    SirenIcon,
    UsersIcon,
} from "lucide-react";

import type { Role } from "@shared/auth";
import type { Viewer } from "@type/command";
import { Link } from "@/components/link";
import { Logo } from "@/components/logo";
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupContent,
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

/** Every page the sidebar can link to, once; the roles below pick from these. */
const PAGES = {
    overview: { title: "Overview", to: "/command", icon: LayoutDashboardIcon, exact: true },
    active: { title: "Active incidents", to: "/command/active", icon: SirenIcon },
    incidents: { title: "Incidents", to: "/command/incidents", icon: ListIcon },
    evidence: { title: "Evidence", to: "/command/evidence", icon: FolderArchiveIcon },
    sites: { title: "Sites", to: "/command/sites", icon: BuildingIcon },
    settings: { title: "Site settings", to: "/command/settings", icon: Settings2Icon },
    users: { title: "Users", to: "/command/users", icon: UsersIcon },
} as const satisfies Record<string, NavItem>;

type Page = keyof typeof PAGES;

interface NavSection {
    label: string;
    pages: Page[];
}

const OPERATOR_NAV: NavSection[] = [
    { label: "Monitoring", pages: ["overview", "active", "incidents", "evidence"] },
    { label: "Site management", pages: ["sites", "settings"] },
];

/**
 * What each role's sidebar shows, in order. Each page also checks the role's
 * permissions on the server, so keep these to pages the role can open.
 */
const NAV: Record<Role, NavSection[]> = {
    owner: [{ label: "Property", pages: ["overview", "incidents", "evidence"] }],
    operator: OPERATOR_NAV,
    // everything an operator has, and the accounts
    admin: [...OPERATOR_NAV, { label: "Administration", pages: ["users"] }],
};

export interface CommandSidebarProps {
    viewer: Viewer;
    /** The owner's selected property; unused for operators, who see every site. */
    activePropertyId?: string;
    /** Incidents open right now, shown beside "Active incidents". */
    liveCount: number;
}

/**
 * The portal's navigation, per role (`NAV`): owners get their property
 * switcher, their property's pages and the control room's number; operators
 * the monitoring console and the sites; admins that and the accounts.
 */
export function CommandSidebar({ viewer, activePropertyId, liveCount }: CommandSidebarProps) {
    const sections = NAV[viewer.role].map(({ label, pages }) => ({
        label,
        items: pages.map((page): NavItem => (page === "active" ? { ...PAGES[page], badge: liveCount } : PAGES[page])),
    }));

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
                {viewer.role === "owner" && (
                    <SidebarGroup>
                        <SidebarGroupContent>
                            <PropertySwitcher
                                properties={viewer.user.properties.map(({ id, name, kind }) => ({ id, name, kind }))}
                                activeId={activePropertyId ?? viewer.user.properties[0].id}
                            />
                        </SidebarGroupContent>
                    </SidebarGroup>
                )}

                {sections.map(({ label, items }) => (
                    <NavMain key={label} label={label} items={items} />
                ))}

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
