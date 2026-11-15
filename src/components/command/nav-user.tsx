"use client";

import { useTransition } from "react";
import { ChevronsUpDownIcon, LogOutIcon, Settings2Icon, UserRoundCogIcon } from "lucide-react";

import { setRole, signOut } from "@/actions/command";
import type { Role, Viewer } from "@type/command";
import { Link } from "@/components/link";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    useSidebar,
} from "@/components/ui/sidebar";

function initials(name: string) {
    return name
        .split(/\s+/)
        .map((part) => part[0])
        .slice(0, 2)
        .join("")
        .toUpperCase();
}

/**
 * The signed-in user, opening onto their settings and sign out — plus, until
 * auth exists, a switch between the demo owner and operator accounts.
 */
export function NavUser({ viewer }: { viewer: Viewer }) {
    const { isMobile, setOpenMobile } = useSidebar();
    const [isPending, startTransition] = useTransition();
    const { name, email } = viewer.user;
    const subtitle = viewer.role === "operator" ? viewer.user.title : email;

    return (
        <SidebarMenu>
            <SidebarMenuItem>
                <DropdownMenu>
                    <DropdownMenuTrigger
                        render={<SidebarMenuButton size="lg" />}
                        aria-label={`Account: ${name}`}
                    >
                        <Avatar>
                            <AvatarFallback>{initials(name)}</AvatarFallback>
                        </Avatar>
                        <span className="grid min-w-0 flex-1 gap-0.5 leading-tight">
                            <span className="truncate text-foreground">{name}</span>
                            {/* addresses are shown as typed, never upper-cased */}
                            <span className="truncate text-[12.5px] text-muted-foreground-soft">{subtitle}</span>
                        </span>
                        <ChevronsUpDownIcon className="ml-auto" />
                    </DropdownMenuTrigger>

                    <DropdownMenuContent
                        side={isMobile ? "top" : "right"}
                        align="end"
                        sideOffset={8}
                        className="w-auto min-w-60"
                    >
                        <DropdownMenuGroup>
                            <DropdownMenuLabel className="grid gap-1 normal-case">
                                <span className="font-sans text-sm tracking-normal text-foreground">{name}</span>
                                <span className="normal-case tracking-normal">{email}</span>
                            </DropdownMenuLabel>
                        </DropdownMenuGroup>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                            render={<Link to="/command/account" />}
                            onClick={() => setOpenMobile(false)}
                        >
                            <UserRoundCogIcon />
                            Account
                        </DropdownMenuItem>
                        {viewer.role === "operator" && (
                            <DropdownMenuItem
                                render={<Link to="/command/settings" />}
                                onClick={() => setOpenMobile(false)}
                            >
                                <Settings2Icon />
                                Site settings
                            </DropdownMenuItem>
                        )}
                        <DropdownMenuSeparator />
                        {/* TODO: remove once accounts and roles come from a real session */}
                        <DropdownMenuGroup>
                            <DropdownMenuLabel>Demo · view as</DropdownMenuLabel>
                            <DropdownMenuRadioGroup
                                value={viewer.role}
                                onValueChange={(role: Role) => {
                                    if (role !== viewer.role) startTransition(() => setRole(role));
                                }}
                            >
                                <DropdownMenuRadioItem value="operator" disabled={isPending}>Operator</DropdownMenuRadioItem>
                                <DropdownMenuRadioItem value="owner" disabled={isPending}>Property owner</DropdownMenuRadioItem>
                            </DropdownMenuRadioGroup>
                        </DropdownMenuGroup>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                            variant="destructive"
                            disabled={isPending}
                            onClick={() => startTransition(() => signOut())}
                        >
                            <LogOutIcon />
                            Sign out
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </SidebarMenuItem>
        </SidebarMenu>
    );
}
