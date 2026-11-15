"use client";

import { useTransition } from "react";
import { ChevronsUpDownIcon, LogOutIcon, UserRoundCogIcon } from "lucide-react";

import { signOut } from "@/actions/command";
import type { Owner } from "@type/command";
import { Link } from "@/components/link";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    useSidebar,
} from "@/components/ui/sidebar";

export type NavUserProps = Pick<Owner, "name" | "email">;

function initials(name: string) {
    return name
        .split(/\s+/)
        .map((part) => part[0])
        .slice(0, 2)
        .join("")
        .toUpperCase();
}

/** The signed-in owner, opening onto their account settings and sign out. */
export function NavUser({ name, email }: NavUserProps) {
    const { isMobile, setOpenMobile } = useSidebar();
    const [isPending, startTransition] = useTransition();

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
                            <span className="truncate text-[12.5px] text-muted-foreground-soft">{email}</span>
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
                            Account settings
                        </DropdownMenuItem>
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
