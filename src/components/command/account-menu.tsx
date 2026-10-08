"use client";

import { useTransition } from "react";
import { ChevronDownIcon, LogOutIcon, UserRoundCogIcon } from "lucide-react";

import { signOut } from "@/actions/command";
import { cn } from "@shared/shadcn/utils";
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
import { TextSpan } from "@/components/typography";

export type AccountMenuProps = Pick<Owner, "name" | "email" | "company"> & {
    className?: string;
};

function initials(name: string) {
    return name
        .split(/\s+/)
        .map((part) => part[0])
        .slice(0, 2)
        .join("")
        .toUpperCase();
}

/** The signed-in owner, opening onto their account settings and sign out. */
export function AccountMenu({ name, email, company, className }: AccountMenuProps) {
    const [isPending, startTransition] = useTransition();

    return (
        <DropdownMenu>
            <DropdownMenuTrigger
                aria-label={`Account: ${name}`}
                className={cn(
                    "group/account flex h-10 items-center gap-3 border border-border bg-foreground/[0.015] pr-3 pl-1 text-left transition-colors duration-300 ease-brand outline-none hover:border-input-hover hover:bg-primary/8 focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 data-popup-open:border-input-hover data-popup-open:bg-primary/8 max-sm:size-10 max-sm:justify-center max-sm:p-0",
                    className
                )}
            >
                <Avatar>
                    <AvatarFallback>{initials(name)}</AvatarFallback>
                </Avatar>
                <span className="grid max-w-40 gap-0.5 leading-none max-sm:hidden">
                    <span className="truncate text-sm text-foreground">{name}</span>
                    <TextSpan variant="muted-soft" size="xs" font="mono1" className="truncate">
                        {company}
                    </TextSpan>
                </span>
                <ChevronDownIcon className="size-3.5 text-muted-foreground-soft transition-transform duration-300 ease-brand group-data-popup-open/account:rotate-180 max-sm:hidden" />
            </DropdownMenuTrigger>

            <DropdownMenuContent align="end" className="w-auto min-w-64">
                <DropdownMenuGroup>
                    <DropdownMenuLabel className="grid gap-1 normal-case">
                        <span className="font-sans text-sm tracking-normal text-foreground">{name}</span>
                        {/* addresses are shown as typed, never upper-cased */}
                        <span className="normal-case tracking-normal">{email}</span>
                    </DropdownMenuLabel>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                {/* TODO: switch to a typed `to` once the account page exists */}
                <DropdownMenuItem render={<Link href="/command/account" />}>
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
    );
}
