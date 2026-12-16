"use client";

import { useActionState } from "react";
import { CctvIcon, InfoIcon, LinkIcon } from "lucide-react";
import { toast } from "sonner";

import { saveSiteSettings } from "@/actions/sites";
import type { Property, SiteStatus } from "@type/command";
import { TextP } from "@/components/typography";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FieldError, FieldGroup } from "@/components/ui/field";
import {
    Item,
    ItemActions,
    ItemContent,
    ItemDescription,
    ItemGroup,
    ItemMedia,
    ItemTitle,
} from "@/components/ui/item";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { DescriptionList, FieldRow, FieldShell, TextField } from "@/components/sections/shared";
import { CameraStateBadge } from "../shared";

const COVERAGE = [
    { value: "incident", label: "Whole active incident" },
    { value: "clip", label: "Fixed 5 minute clip" },
    { value: "continuous", label: "Continuous recording" },
];
const MODES = [
    { value: "test", label: "Test — nominated test recipient" },
    { value: "live", label: "Live — flight operations partner" },
];
const DELIVERY = [
    { value: "email-link", label: "Email + secure acknowledgement link" },
    { value: "email", label: "Email only" },
    { value: "webhook", label: "Webhook + email" },
];

const STATUSES: { value: SiteStatus; label: string }[] = [
    { value: "paused", label: "Intake paused — not watched yet" },
    { value: "monitoring", label: "Monitoring" },
    { value: "attention", label: "Needs attention" },
];

function SettingsSelect({ id, name, label, items, defaultValue, disabled, description, errors }: {
    id: string;
    name: string;
    label: string;
    items: { value: string; label: string }[];
    defaultValue: string;
    disabled?: boolean;
    description?: string;
    errors?: string[];
}) {
    return (
        <FieldShell id={id} label={label} description={description} errors={errors}>
            <Select name={name} items={items} defaultValue={defaultValue} disabled={disabled}>
                <SelectTrigger id={id}>
                    <SelectValue />
                </SelectTrigger>
                <SelectContent>
                    {items.map((i) => (
                        <SelectItem key={i.value} value={i.value}>{i.label}</SelectItem>
                    ))}
                </SelectContent>
            </Select>
        </FieldShell>
    );
}

export interface SiteSettingsFormProps {
    site: Property;
    /** admins commission and pause sites; for operators the status is shown, not changed */
    canCommission: boolean;
}

/** One site's configuration: status and cover, CCTV evidence, response routing, cameras, access. */
export function SiteSettingsForm({ site, canCommission }: SiteSettingsFormProps) {
    // a save refreshes the page, which starts this form over (see the settings page); the toast outlives it
    const [state, action, isPending] = useActionState(async (previous: unknown, formData: FormData) => {
        const next = await saveSiteSettings(previous, formData);
        if (next.saved) toast.success(`Saved ${site.name}'s settings.`);
        return next;
    }, null);
    const errors = state?.properties;
    const { settings } = site;

    return (
        <form action={action} className="grid gap-5">
            <input type="hidden" name="site" value={site.id} />

            <div className="grid items-start gap-5 lg:grid-cols-2 2xl:grid-cols-3">
                <Card size="sm">
                    <CardHeader className="border-b border-border-soft">
                        <CardTitle>Status &amp; cover</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <FieldGroup className="gap-5">
                            <SettingsSelect
                                id="settings-status"
                                name="status"
                                label="Status"
                                items={STATUSES}
                                defaultValue={site.status}
                                disabled={!canCommission}
                                description={canCommission ? "Set it to Monitoring once the site is commissioned." : "Only admins change a site's status."}
                                errors={errors?.status?.errors}
                            />
                            <TextField
                                id="settings-supervision"
                                name="supervision"
                                label="Supervision"
                                placeholder="24/7 remote monitoring"
                                defaultValue={site.supervision ?? ""}
                                maxLength={120}
                                errors={errors?.supervision?.errors}
                            />
                            <TextField
                                id="settings-aerial"
                                name="aerialPartner"
                                label="Aerial partner"
                                placeholder="Who flies when a drone is requested"
                                defaultValue={site.aerialPartner ?? ""}
                                maxLength={120}
                                errors={errors?.aerialPartner?.errors}
                            />
                            <TextField
                                id="settings-retention"
                                name="retentionDays"
                                type="number"
                                min={1}
                                max={3650}
                                label="Footage kept (days)"
                                defaultValue={site.retentionDays ?? ""}
                                errors={errors?.retentionDays?.errors}
                            />
                        </FieldGroup>
                    </CardContent>
                </Card>

                <Card size="sm">
                    <CardHeader className="border-b border-border-soft">
                        <CardTitle>CCTV evidence</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <FieldGroup className="gap-5">
                            <SettingsSelect id="settings-coverage" name="coverage" label="Recording coverage" items={COVERAGE} defaultValue={settings.coverage} errors={errors?.coverage?.errors} />
                            <FieldRow>
                                <TextField id="settings-pre" name="preEvent" type="number" min={0} max={120} label="Seconds before" defaultValue={settings.preEventSeconds} errors={errors?.preEvent?.errors} />
                                <TextField id="settings-post" name="postEvent" type="number" min={0} max={120} label="Seconds after" defaultValue={settings.postEventSeconds} errors={errors?.postEvent?.errors} />
                            </FieldRow>
                        </FieldGroup>
                    </CardContent>
                </Card>

                <Card size="sm">
                    <CardHeader className="border-b border-border-soft">
                        <CardTitle>Response requests</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <FieldGroup className="gap-5">
                            <SettingsSelect id="settings-mode" name="mode" label="Mode" items={MODES} defaultValue={settings.responseMode} errors={errors?.mode?.errors} />
                            <TextField
                                id="settings-contact"
                                name="contact"
                                type="email"
                                label="Flight operations contact"
                                placeholder="ops@partner.co.uk"
                                description="Required in live mode."
                                defaultValue={settings.flightOpsContact ?? ""}
                                errors={errors?.contact?.errors}
                            />
                            <SettingsSelect id="settings-delivery" name="delivery" label="Delivery" items={DELIVERY} defaultValue={settings.delivery} errors={errors?.delivery?.errors} />
                            <TextP variant="muted-soft" size="sm" className="flex gap-2.5">
                                <InfoIcon className="mt-1 size-3.5 shrink-0" />
                                Requests never fly the aircraft or call the police automatically.
                            </TextP>
                        </FieldGroup>
                    </CardContent>
                </Card>

                <Card size="sm">
                    <CardHeader className="border-b border-border-soft">
                        <CardTitle>Cameras</CardTitle>
                    </CardHeader>
                    <CardContent>
                        {site.cameras.length ? (
                            <ItemGroup className="gap-0 has-data-[size=sm]:gap-0">
                                {site.cameras.map((camera) => (
                                    <Item key={camera.id} role="listitem" variant="list" size="sm" className="first:pt-0 last:pb-0">
                                        <ItemMedia variant="icon">
                                            <CctvIcon />
                                        </ItemMedia>
                                        <ItemContent>
                                            <ItemTitle>{camera.zone}</ItemTitle>
                                            <ItemDescription>{camera.id} · {camera.model}</ItemDescription>
                                        </ItemContent>
                                        <ItemActions>
                                            <CameraStateBadge state={camera.state} />
                                        </ItemActions>
                                    </Item>
                                ))}
                            </ItemGroup>
                        ) : (
                            <TextP variant="muted" size="sm">No cameras connected yet.</TextP>
                        )}
                        {/* TODO: probe the stream once cameras are really connected */}
                        <Button type="button" variant="outline" size="sm" className="mt-5 w-full" disabled title="Not available yet">
                            <LinkIcon data-icon="inline-start" />
                            Test connection
                        </Button>
                    </CardContent>
                </Card>

                <Card size="sm">
                    <CardHeader className="border-b border-border-soft">
                        <CardTitle>Site setup</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <DescriptionList
                            items={[
                                { term: "Reference", detail: <span className="font-mono">{site.code}</span> },
                                { term: "Region", detail: site.region ?? "Not set" },
                                { term: "Connection", detail: site.connection },
                                { term: "Recording", detail: site.recording },
                                { term: "Cameras", detail: String(site.cameras.length) },
                            ]}
                        />
                    </CardContent>
                </Card>

                <Card size="sm">
                    <CardHeader className="border-b border-border-soft">
                        <CardTitle>Access</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <DescriptionList
                            items={[
                                {
                                    term: "Owners",
                                    detail: site.owners.length ? site.owners.map((o) => o.name).join(", ") : "None yet",
                                },
                                { term: "Operators", detail: "Every operator and admin" },
                            ]}
                        />
                    </CardContent>
                </Card>
            </div>

            <div className="sticky bottom-0 flex flex-wrap items-center justify-end gap-4 border-t border-border-soft bg-background/80 py-4 supports-backdrop-filter:backdrop-blur-md">
                {state?.error && <FieldError>{state.error}</FieldError>}
                <Button type="submit" disabled={isPending}>
                    {isPending ? "Saving…" : "Save changes"}
                </Button>
            </div>
        </form>
    );
}
