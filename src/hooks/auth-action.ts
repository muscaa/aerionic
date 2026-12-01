"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { authErrorMessage } from "@client/auth";

/** What every auth client call resolves to. */
export type AuthResult = { error: { code?: string; status?: number; message?: string } | null };

/**
 * Runs an auth client call, then reloads the page's data: the portal's pages
 * render on the server, so a refresh shows the change (a new name in the
 * sidebar, a row in a table).
 */
export function useAuthAction() {
    const router = useRouter();
    const [isPending, startTransition] = useTransition();

    /** Resolves to an error message, or nothing when it worked (and a toast says `done`). */
    const run = (action: () => Promise<AuthResult>, done: string) =>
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
