"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { UserPlusIcon } from "lucide-react";

import { authClient, authErrorMessage } from "@client/auth";
import { DEFAULT_ROLE, ROLE_LABELS, ROLES, type Role } from "@shared/auth";
import type { AdminUser } from "@type/users";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { FieldError, FieldGroup } from "@/components/ui/field";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { FieldShell, TextField } from "@/components/sections/shared";

/** Where "choose a password" links lead; Better Auth adds the token. */
export const PASSWORD_PAGE = "/reset-password";

const ROLE_ITEMS = ROLES.map((role) => ({ value: role, label: ROLE_LABELS[role] }));

type Result = { error: { code?: string; status?: number; message?: string } | null };

/**
 * Runs an auth client call and reloads the page's data after it: the table is
 * rendered on the server, so a refresh shows the change.
 */
export function useUserAction() {
    const router = useRouter();
    const [isPending, startTransition] = useTransition();

    /** Resolves to an error message, or nothing when it worked (and the toast says `done`). */
    const run = (action: () => Promise<Result>, done: string) =>
        new Promise<string | undefined>((resolve) => {
            startTransition(async () => {
                const { error } = await action();
                if (error) {
                    resolve(authErrorMessage(error));
                    return;
                }
                toast.success(done);
                router.refresh();
                resolve(undefined);
            });
        });

    return { run, isPending };
}

function RoleSelect({ defaultValue, disabled }: { defaultValue: Role; disabled?: boolean }) {
    return (
        <Select name="role" items={ROLE_ITEMS} defaultValue={defaultValue} disabled={disabled}>
            <SelectTrigger id="user-role" className="w-full">
                <SelectValue />
            </SelectTrigger>
            <SelectContent>
                {ROLE_ITEMS.map((item) => (
                    <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>
                ))}
            </SelectContent>
        </Select>
    );
}

const text = (form: FormData, name: string) => String(form.get(name) ?? "").trim();

/** Creates the account without a password; the user chooses one from the email it gets. */
export function AddUserDialog() {
    const [open, setOpen] = useState(false);
    const [error, setError] = useState<string>();
    const { run, isPending } = useUserAction();

    const submit = async (form: FormData) => {
        const email = text(form, "email");
        const role = text(form, "role") as Role;

        const failed = await run(async () => {
            const created = await authClient.admin.createUser({
                email,
                // the server falls back to the part of the email before the @
                name: text(form, "name"),
                role,
                // the link to choose a password goes to this address, which confirms it
                data: { emailVerified: true },
            });
            if (created.error) return created;
            return authClient.requestPasswordReset({ email, redirectTo: PASSWORD_PAGE });
        }, `Added ${email}. They've been sent a link to choose a password.`);

        setError(failed);
        if (!failed) setOpen(false);
    };

    return (
        <Dialog open={open} onOpenChange={(next) => { setOpen(next); setError(undefined); }}>
            <Button size="sm" onClick={() => setOpen(true)}>
                <UserPlusIcon data-icon="inline-start" />
                Add user
            </Button>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Add user</DialogTitle>
                    <DialogDescription>
                        They get an email with a link to choose their password.
                    </DialogDescription>
                </DialogHeader>
                <form action={submit}>
                    <FieldGroup className="gap-5">
                        <TextField id="user-email" name="email" type="email" label="Email" required autoComplete="off" />
                        <TextField
                            id="user-name"
                            name="name"
                            label="Name"
                            maxLength={100}
                            autoComplete="off"
                            description="Optional; without one, the part of the email before the @."
                        />
                        <FieldShell id="user-role" label="Role" required>
                            <RoleSelect defaultValue={DEFAULT_ROLE} />
                        </FieldShell>
                        {error && <FieldError>{error}</FieldError>}
                    </FieldGroup>
                    <DialogFooter className="mt-8">
                        <Button type="submit" disabled={isPending}>
                            {isPending ? "Adding…" : "Add user"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

export interface UserDialogProps {
    user: AdminUser;
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

/** Name and role. Admins can't change their own role, so they can't lock themselves out. */
export function EditUserDialog({ user, self, open, onOpenChange }: UserDialogProps & { self: boolean }) {
    const [error, setError] = useState<string>();
    const { run, isPending } = useUserAction();

    const submit = async (form: FormData) => {
        const name = text(form, "name");
        // a disabled select isn't sent
        const role = (text(form, "role") || user.role) as Role;

        const failed = await run(async () => {
            if (name !== user.name) {
                const updated = await authClient.admin.updateUser({ userId: user.id, data: { name } });
                if (updated.error) return updated;
            }
            if (role !== user.role) {
                return authClient.admin.setRole({ userId: user.id, role });
            }
            return { error: null };
        }, `Saved ${user.email}.`);

        setError(failed);
        if (!failed) onOpenChange(false);
    };

    return (
        <Dialog open={open} onOpenChange={(next) => { onOpenChange(next); setError(undefined); }}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Edit user</DialogTitle>
                    <DialogDescription>{user.email}</DialogDescription>
                </DialogHeader>
                <form action={submit}>
                    <FieldGroup className="gap-5">
                        <TextField id="user-name" name="name" label="Name" defaultValue={user.name} maxLength={100} required />
                        <FieldShell
                            id="user-role"
                            label="Role"
                            description={self ? "You can't change your own role." : undefined}
                        >
                            <RoleSelect defaultValue={user.role} disabled={self} />
                        </FieldShell>
                        {error && <FieldError>{error}</FieldError>}
                    </FieldGroup>
                    <DialogFooter className="mt-8">
                        <Button type="submit" disabled={isPending}>
                            {isPending ? "Saving…" : "Save"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

/** Removes the account for good, with its sessions. */
export function DeleteUserDialog({ user, open, onOpenChange }: UserDialogProps) {
    const [error, setError] = useState<string>();
    const { run, isPending } = useUserAction();

    const submit = async () => {
        const failed = await run(() => authClient.admin.removeUser({ userId: user.id }), `Deleted ${user.email}.`);
        setError(failed);
        if (!failed) onOpenChange(false);
    };

    return (
        <Dialog open={open} onOpenChange={(next) => { onOpenChange(next); setError(undefined); }}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Delete user</DialogTitle>
                    <DialogDescription>
                        {user.email} loses access straight away. This can&apos;t be undone.
                    </DialogDescription>
                </DialogHeader>
                {error && <FieldError>{error}</FieldError>}
                <DialogFooter className="mt-4">
                    <Button
                        variant="outline"
                        className="border-color4-line text-destructive hover:bg-color4-background hover:text-destructive"
                        disabled={isPending}
                        onClick={submit}
                    >
                        {isPending ? "Deleting…" : "Delete user"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
