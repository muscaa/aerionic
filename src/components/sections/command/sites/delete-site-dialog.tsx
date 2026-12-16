"use client";

import { useTransition } from "react";
import { Trash2Icon } from "lucide-react";

import { deleteSite } from "@/actions/sites";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";

const destructive = "border-color4-line text-destructive hover:bg-color4-background hover:text-destructive";

/** Deletes the site for good, after asking. Its owners keep their accounts. */
export function DeleteSiteDialog({ siteId, name }: { siteId: string; name: string }) {
    const [isPending, startTransition] = useTransition();

    return (
        <Dialog>
            <DialogTrigger render={<Button variant="outline" size="sm" className={destructive} />}>
                <Trash2Icon data-icon="inline-start" />
                Delete
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Delete {name}?</DialogTitle>
                    <DialogDescription>
                        The site goes for good, and its owners stop seeing it. Their accounts stay. This can&apos;t be
                        undone.
                    </DialogDescription>
                </DialogHeader>
                <DialogFooter className="mt-4">
                    <Button
                        variant="outline"
                        className={destructive}
                        disabled={isPending}
                        onClick={() => startTransition(() => deleteSite(siteId))}
                    >
                        {isPending ? "Deleting…" : "Delete site"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
