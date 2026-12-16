"use client";

import { useActionState, useEffect, useTransition } from "react";
import { toast } from "sonner";
import { UserMinusIcon, UserRoundIcon } from "lucide-react";

import { addSiteOwner, removeSiteOwner } from "@/actions/sites";
import type { SiteOwner } from "@type/command";
import { TextP } from "@/components/typography";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
    Item,
    ItemActions,
    ItemContent,
    ItemDescription,
    ItemGroup,
    ItemMedia,
    ItemTitle,
} from "@/components/ui/item";
import { TextField } from "@/components/sections/shared";

function AddOwnerForm({ siteId }: { siteId: string }) {
    const [state, action, isPending] = useActionState(addSiteOwner, null);

    useEffect(() => {
        if (!state?.added) return;
        if (state.notEmailed) {
            toast.warning(`Added ${state.added}, but their password email didn't send. Resend it from the users page.`);
        } else {
            toast.success(`Added ${state.added}.`);
        }
    }, [state]);

    return (
        // keyed by what was added, so the field empties after each one
        <form key={state?.added} action={action} className="flex items-start gap-3">
            <input type="hidden" name="siteId" value={siteId} />
            <div className="min-w-0 flex-1">
                <TextField
                    id="owner-email"
                    name="email"
                    type="email"
                    label="Add owner"
                    placeholder="owner@company.co.uk"
                    description="A new address gets an owner account and an email to choose a password."
                    autoComplete="off"
                    required
                    errors={state?.properties?.email?.errors}
                />
            </div>
            <Button type="submit" variant="outline" className="mt-6.5" disabled={isPending}>
                {isPending ? "Adding…" : "Add"}
            </Button>
        </form>
    );
}

export interface SiteOwnersProps {
    siteId: string;
    owners: SiteOwner[];
    /** admins add and remove owners; operators only see them */
    editable: boolean;
}

/** The owner accounts that see this site in their portal. */
export function SiteOwners({ siteId, owners, editable }: SiteOwnersProps) {
    const [isPending, startTransition] = useTransition();

    return (
        <Card size="sm">
            <CardHeader className="border-b border-border-soft">
                <CardTitle>Owners</CardTitle>
                <CardDescription>Who sees this site in the owner portal.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-6">
                {owners.length ? (
                    <ItemGroup className="gap-0 has-data-[size=sm]:gap-0">
                        {owners.map((owner) => (
                            <Item key={owner.id} role="listitem" variant="list" size="sm" className="first:pt-0 last:pb-0">
                                <ItemMedia variant="icon">
                                    <UserRoundIcon />
                                </ItemMedia>
                                <ItemContent>
                                    <ItemTitle>{owner.name}</ItemTitle>
                                    {/* addresses are shown as typed, never upper-cased */}
                                    <ItemDescription className="normal-case">{owner.email}</ItemDescription>
                                </ItemContent>
                                {editable && (
                                    <ItemActions>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="px-0"
                                            aria-label={`Remove ${owner.email}`}
                                            disabled={isPending}
                                            onClick={() => startTransition(async () => {
                                                await removeSiteOwner(siteId, owner.id);
                                                toast.success(`${owner.email} no longer sees this site.`);
                                            })}
                                        >
                                            <UserMinusIcon />
                                        </Button>
                                    </ItemActions>
                                )}
                            </Item>
                        ))}
                    </ItemGroup>
                ) : (
                    <TextP variant="muted" size="sm">No owners yet: nobody sees this site in the owner portal.</TextP>
                )}
                {editable && <AddOwnerForm siteId={siteId} />}
            </CardContent>
        </Card>
    );
}
