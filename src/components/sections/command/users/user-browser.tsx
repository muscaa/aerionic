"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import {
    BanIcon,
    EllipsisIcon,
    KeyRoundIcon,
    LockOpenIcon,
    LogOutIcon,
    PencilIcon,
    SearchIcon,
    SearchXIcon,
    Trash2Icon,
} from "lucide-react";

import { authClient } from "@client/auth";
import { ROLE_LABELS, ROLES, type Role } from "@shared/auth";
import { formatDate } from "@shared/format";
import type { AdminUser, UserStatus } from "@type/users";
import { useAuthAction } from "@/hooks/auth-action";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Field, FieldLabel } from "@/components/ui/field";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import {
    AddUserDialog,
    DeleteUserDialog,
    EditUserDialog,
    PASSWORD_PAGE,
} from "./user-dialogs";

const STATUS: Record<UserStatus, { label: string; variant: "success" | "warning" | "destructive" }> = {
    active: { label: "Active", variant: "success" },
    unconfirmed: { label: "Email unconfirmed", variant: "warning" },
    banned: { label: "Suspended", variant: "destructive" },
};

function statusOf(user: AdminUser): UserStatus {
    if (user.banned) return "banned";
    if (!user.emailVerified) return "unconfirmed";
    return "active";
}

const ROLE_FILTER_ITEMS = [
    { value: "all", label: "All roles" },
    ...ROLES.map((role) => ({ value: role, label: ROLE_LABELS[role] })),
];

/** The "…" menu of a user's row. Admins can't suspend or delete themselves. */
function UserActions({ user, self }: { user: AdminUser; self: boolean }) {
    const [dialog, setDialog] = useState<"edit" | "delete">();
    const { run } = useAuthAction();

    /** Runs an action straight from the menu; how it went shows in a toast. */
    const quick = async (action: Parameters<typeof run>[0], done: string) => {
        const failed = await run(action, done);
        if (failed) toast.error(failed);
    };

    const closeDialog = (open: boolean) => setDialog(open ? dialog : undefined);

    return (
        <>
            <DropdownMenu>
                <DropdownMenuTrigger
                    render={<Button variant="ghost" size="icon" className="px-0" aria-label={`Actions for ${user.email}`} />}
                >
                    <EllipsisIcon />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-auto min-w-56">
                    <DropdownMenuItem onClick={() => setDialog("edit")}>
                        <PencilIcon />
                        Edit
                    </DropdownMenuItem>
                    <DropdownMenuItem
                        onClick={() => quick(
                            () => authClient.requestPasswordReset({ email: user.email, redirectTo: PASSWORD_PAGE }),
                            `Sent ${user.email} a link to choose a password.`
                        )}
                    >
                        <KeyRoundIcon />
                        Send password link
                    </DropdownMenuItem>
                    {!self && (
                        <>
                            <DropdownMenuItem
                                onClick={() => quick(
                                    () => authClient.admin.revokeUserSessions({ userId: user.id }),
                                    `Signed ${user.email} out everywhere.`
                                )}
                            >
                                <LogOutIcon />
                                Sign out everywhere
                            </DropdownMenuItem>
                            <DropdownMenuItem
                                onClick={() => user.banned
                                    ? quick(() => authClient.admin.unbanUser({ userId: user.id }), `${user.email} can sign in again.`)
                                    : quick(() => authClient.admin.banUser({ userId: user.id }), `Suspended ${user.email}.`)}
                            >
                                {user.banned ? <LockOpenIcon /> : <BanIcon />}
                                {user.banned ? "Lift suspension" : "Suspend"}
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem variant="destructive" onClick={() => setDialog("delete")}>
                                <Trash2Icon />
                                Delete
                            </DropdownMenuItem>
                        </>
                    )}
                </DropdownMenuContent>
            </DropdownMenu>
            {/* keyed by the saved values, so its fields start over from them once saved */}
            <EditUserDialog
                key={`${user.name}-${user.role}`}
                user={user}
                self={self}
                open={dialog === "edit"}
                onOpenChange={closeDialog}
            />
            {!self && <DeleteUserDialog user={user} open={dialog === "delete"} onOpenChange={closeDialog} />}
        </>
    );
}

export interface UserBrowserProps {
    users: AdminUser[];
    /** The signed-in admin, who can't lock themselves out. */
    selfId: string;
}

/** Every account, with adding, editing, suspending and deleting them. */
export function UserBrowser({ users, selfId }: UserBrowserProps) {
    const [query, setQuery] = useState("");
    const [role, setRole] = useState<Role | "all">("all");

    const results = useMemo(() => {
        const needle = query.trim().toLowerCase();
        return users.filter((user) =>
            (role === "all" || user.role === role)
            && (!needle || user.name.toLowerCase().includes(needle) || user.email.toLowerCase().includes(needle))
        );
    }, [users, query, role]);
    const filtered = !!query.trim() || role !== "all";

    return (
        <Card size="sm" className="gap-0 pb-0">
            <CardHeader className="border-b border-border-soft">
                <CardTitle>
                    {results.length} {results.length === 1 ? "user" : "users"}
                </CardTitle>
                <CardDescription>
                    {filtered ? `Filtered from ${users.length}.` : "Newest first."}
                </CardDescription>
                <CardAction>
                    <AddUserDialog />
                </CardAction>
            </CardHeader>

            <div
                role="search"
                className="grid grid-cols-2 items-end gap-4 border-b border-border-soft px-(--card-spacing) py-5 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_auto]"
            >
                <Field className="col-span-2 xl:col-span-1">
                    <FieldLabel htmlFor="user-search">Search</FieldLabel>
                    <InputGroup>
                        <InputGroupAddon>
                            <SearchIcon />
                        </InputGroupAddon>
                        <InputGroupInput
                            id="user-search"
                            type="search"
                            placeholder="Name or email…"
                            autoComplete="off"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                        />
                    </InputGroup>
                </Field>
                <Field>
                    <FieldLabel htmlFor="user-role-filter">Role</FieldLabel>
                    <Select
                        items={ROLE_FILTER_ITEMS}
                        value={role}
                        onValueChange={(value) => setRole((value ?? "all") as Role | "all")}
                    >
                        <SelectTrigger id="user-role-filter">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            {ROLE_FILTER_ITEMS.map((item) => (
                                <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </Field>
                <Button
                    variant="outline"
                    disabled={!filtered}
                    onClick={() => { setQuery(""); setRole("all"); }}
                >
                    Clear
                </Button>
            </div>

            {results.length ? (
                <Table className="[&_tr>*:first-child]:pl-(--card-spacing) [&_tr>*:last-child]:pr-(--card-spacing)">
                    <TableHeader>
                        <TableRow>
                            <TableHead>Name</TableHead>
                            <TableHead>Email</TableHead>
                            <TableHead>Role</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Added</TableHead>
                            <TableHead>
                                <span className="sr-only">Actions</span>
                            </TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {results.map((user) => {
                            const self = user.id === selfId;
                            const status = STATUS[statusOf(user)];
                            return (
                                <TableRow key={user.id}>
                                    <TableCell>
                                        <span className="flex items-center gap-2.5">
                                            <span className="text-foreground">{user.name}</span>
                                            {self && <Badge variant="outline">You</Badge>}
                                        </span>
                                    </TableCell>
                                    <TableCell>{user.email}</TableCell>
                                    <TableCell>
                                        <Badge variant={user.role === "owner" ? "outline" : "default"}>
                                            {ROLE_LABELS[user.role]}
                                        </Badge>
                                    </TableCell>
                                    <TableCell>
                                        <Badge variant={status.variant}>{status.label}</Badge>
                                    </TableCell>
                                    <TableCell className="tabular-nums">{formatDate(user.createdAt)}</TableCell>
                                    <TableCell className="text-right">
                                        <UserActions user={user} self={self} />
                                    </TableCell>
                                </TableRow>
                            );
                        })}
                    </TableBody>
                </Table>
            ) : (
                <Empty>
                    <EmptyHeader>
                        <EmptyMedia variant="icon">
                            <SearchXIcon />
                        </EmptyMedia>
                        <EmptyTitle>No users match</EmptyTitle>
                        <EmptyDescription>Try a different search or role.</EmptyDescription>
                    </EmptyHeader>
                </Empty>
            )}
        </Card>
    );
}
