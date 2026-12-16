"use client";

import { useActionState, useState } from "react";
import { ArrowRightIcon } from "lucide-react";

import { reportIncident } from "@/actions/command";
import { INCIDENT_TYPES, type Camera, type Property } from "@type/command";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { FieldShell } from "@/components/sections/shared";
import { triggerButton, type TriggerButton } from "./trigger-button";

export type ReportSite = Pick<Property, "id" | "name"> & { cameras: Pick<Camera, "id" | "code" | "zone">[] };

export interface ReportIncidentDialogProps {
    sites: readonly ReportSite[];
    /** Locks the dialog to one site, e.g. on that site's page. */
    siteId?: string;
    /** Starts with "test incident" ticked. */
    test?: boolean;
    /** The button that opens the dialog. */
    trigger: TriggerButton;
}

/**
 * Opens a live incident by hand: a real report, or a test that walks the
 * review, request and resolve flow. Lands on the new incident when sent.
 */
export function ReportIncidentDialog({ sites, siteId, test = false, trigger }: ReportIncidentDialogProps) {
    const [state, action, isPending] = useActionState(reportIncident, null);
    const [site, setSite] = useState(siteId ?? sites[0]?.id ?? "");
    const errors = state?.properties;
    const cameras = sites.find((s) => s.id === site)?.cameras ?? [];

    const siteItems = sites.map((s) => ({ value: s.id, label: s.name }));
    // a site without cameras yet: the incident covers all of it
    const cameraItems = cameras.length
        ? cameras.map((c) => ({ value: c.id, label: `${c.code} · ${c.zone}` }))
        : [{ value: "—", label: "Whole site (no cameras yet)" }];
    const typeItems = INCIDENT_TYPES.map((t) => ({ value: t, label: t }));

    return (
        <Dialog>
            <DialogTrigger render={triggerButton(trigger)}>{trigger.label}</DialogTrigger>
            <DialogContent className="sm:max-w-xl">
                <DialogHeader>
                    <DialogTitle>{test ? "Create test incident" : "Report an incident"}</DialogTitle>
                    <DialogDescription>
                        {test
                            ? "Walks the site through review, drone request and resolve. Saved to the record marked as a test."
                            : "Opens a live incident and takes you straight to it."}
                    </DialogDescription>
                </DialogHeader>

                <form action={action}>
                    <FieldGroup className="gap-5">
                        {siteId ? (
                            <input type="hidden" name="site" value={siteId} />
                        ) : (
                            <FieldShell id="report-site" label="Site" required errors={errors?.site?.errors}>
                                <Select name="site" items={siteItems} value={site} onValueChange={(v) => setSite(String(v))}>
                                    <SelectTrigger id="report-site">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {siteItems.map((s) => (
                                            <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </FieldShell>
                        )}

                        <div className="grid items-start gap-5 sm:grid-cols-2">
                            <FieldShell id="report-camera" label="Camera / zone" required errors={errors?.camera?.errors}>
                                {/* keyed on the site so the choice resets when the site changes */}
                                <Select key={site} name="camera" items={cameraItems} defaultValue={cameraItems[0]?.value}>
                                    <SelectTrigger id="report-camera">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {cameraItems.map((c) => (
                                            <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </FieldShell>
                            <FieldShell id="report-type" label="Type" required errors={errors?.type?.errors}>
                                <Select name="type" items={typeItems} defaultValue={typeItems[0].value}>
                                    <SelectTrigger id="report-type">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {typeItems.map((t) => (
                                            <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </FieldShell>
                        </div>

                        <FieldShell id="report-description" label="What's happening?" required errors={errors?.description?.errors}>
                            <Textarea
                                id="report-description"
                                name="description"
                                required
                                placeholder={test ? "e.g. Walking the fence-line alert end to end before the shift" : "e.g. Person crouched by the west fence"}
                                aria-invalid={errors?.description?.errors?.length ? true : undefined}
                            />
                        </FieldShell>

                        <Field orientation="horizontal">
                            <Checkbox id="report-test" name="test" defaultChecked={test} />
                            <FieldLabel htmlFor="report-test">Test incident — not a real alarm</FieldLabel>
                        </Field>
                    </FieldGroup>

                    <DialogFooter className="mt-8">
                        <Button type="submit" variant={test ? "default" : "outline"} disabled={isPending} className={test ? undefined : "border-color4-line text-destructive hover:bg-color4-background"}>
                            {isPending ? "Opening…" : test ? "Start test incident" : "Report incident"}
                            <ArrowRightIcon data-icon="inline-end" />
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
