"use client";

import { useActionState, useState } from "react";
import { toast } from "sonner";

import { createSite, updateSite } from "@/actions/sites";
import { PROPERTY_KINDS, type SiteFormValues } from "@type/command";
import { keepValues } from "@/hooks/keep-values";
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
import { FieldError, FieldGroup } from "@/components/ui/field";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { FieldRow, FieldShell, TextField } from "@/components/sections/shared";
import { triggerButton, type TriggerButton } from "../shared";

const KIND_ITEMS = PROPERTY_KINDS.map((kind) => ({ value: kind, label: kind }));

export type SiteFormDialogProps = {
    /** the button that opens it */
    trigger: TriggerButton;
} & (
    | { mode: "create"; site?: undefined }
    | { mode: "edit"; site: SiteFormValues & { id: string } }
);

/**
 * A site's name, kind, owner company and address. Adding a site also takes its
 * owners' emails; on an existing site they're managed in its owners card.
 */
export function SiteFormDialog({ mode, site, trigger }: SiteFormDialogProps) {
    const [open, setOpen] = useState(false);
    const [state, action, isPending] = useActionState(async (previous: unknown, formData: FormData) => {
        const next = await (mode === "create" ? createSite : updateSite)(previous, formData);
        // an edit stays on the page: close once it's saved (adding goes to the new site instead)
        if (next.saved) {
            setOpen(false);
            toast.success("Site saved.");
        }
        return next;
    }, null);
    const errors = state?.properties;

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger render={triggerButton(trigger)}>{trigger.label}</DialogTrigger>
            <DialogContent className="sm:max-w-2xl">
                <DialogHeader>
                    <DialogTitle>{mode === "create" ? "Add site" : "Edit site"}</DialogTitle>
                    <DialogDescription>
                        {mode === "create"
                            ? "New sites start with intake paused, until they're commissioned."
                            : "Changes show for everyone straight away, owners included."}
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={keepValues(action)}>
                    {site && <input type="hidden" name="id" value={site.id} />}
                    <FieldGroup className="gap-5">
                        <FieldRow>
                            <TextField
                                id="site-name"
                                name="name"
                                label="Site name"
                                placeholder="Ardley Distribution Park"
                                defaultValue={site?.name}
                                maxLength={120}
                                required
                                errors={errors?.name?.errors}
                            />
                            <FieldShell id="site-kind" label="Type" required errors={errors?.kind?.errors}>
                                <Select name="kind" items={KIND_ITEMS} defaultValue={site?.kind ?? KIND_ITEMS[0].value}>
                                    <SelectTrigger id="site-kind" className="w-full">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {KIND_ITEMS.map((item) => (
                                            <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </FieldShell>
                        </FieldRow>
                        <TextField
                            id="site-company"
                            name="company"
                            label="Owner company"
                            placeholder="Ardley Estates Ltd"
                            description="Optional: who owns the property, as it should appear on reports."
                            defaultValue={site?.company}
                            maxLength={120}
                            errors={errors?.company?.errors}
                        />
                        <TextField
                            id="site-address"
                            name="address"
                            label="Address"
                            placeholder="Unit 4, Ardley Road, Bicester"
                            autoComplete="off"
                            defaultValue={site?.address}
                            maxLength={200}
                            required
                            errors={errors?.address?.errors}
                        />
                        <FieldRow>
                            <TextField
                                id="site-postcode"
                                name="postcode"
                                label="Postcode"
                                placeholder="OX27 7QT"
                                autoComplete="off"
                                defaultValue={site?.postcode}
                                maxLength={12}
                                errors={errors?.postcode?.errors}
                            />
                            <TextField
                                id="site-region"
                                name="region"
                                label="Region"
                                placeholder="Oxfordshire"
                                defaultValue={site?.region}
                                maxLength={80}
                                errors={errors?.region?.errors}
                            />
                        </FieldRow>
                        {mode === "create" && (
                            <FieldShell
                                id="site-owners"
                                label="Owner emails"
                                description="One per line. Existing owners get access; new addresses get an owner account and an email to choose a password."
                                errors={errors?.owners?.errors}
                            >
                                <Textarea
                                    id="site-owners"
                                    name="owners"
                                    placeholder="owner@company.co.uk"
                                    className="min-h-20"
                                    aria-invalid={errors?.owners?.errors?.length ? true : undefined}
                                />
                            </FieldShell>
                        )}
                        {state?.error && <FieldError>{state.error}</FieldError>}
                    </FieldGroup>
                    <DialogFooter className="mt-8">
                        <Button type="submit" disabled={isPending}>
                            {isPending ? "Saving…" : mode === "create" ? "Add site" : "Save"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
