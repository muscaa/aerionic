"use client";

import { useActionState } from "react";
import { CheckIcon, CctvIcon, InfoIcon, LinkIcon } from "lucide-react";

import { saveSiteSettings } from "@/actions/command";
import type { Property } from "@type/command";
import { TextP, TextSpan } from "@/components/typography";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FieldGroup } from "@/components/ui/field";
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

// TODO: real access lists once accounts exist.
const ACCESS = [
    { name: "Stefan Hoffelner", role: "Admin" },
    { name: "Test operator", role: "Operator" },
    { name: "ARC partner", role: "Read only" },
];

function SettingsSelect({ id, name, label, items, defaultValue }: {
    id: string;
    name: string;
    label: string;
    items: { value: string; label: string }[];
    defaultValue: string;
}) {
    return (
        <FieldShell id={id} label={label}>
            <Select name={name} items={items} defaultValue={defaultValue}>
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

/** One site's configuration: identity, CCTV evidence, response routing, cameras, access. */
export function SiteSettingsForm({ site }: { site: Property }) {
    const [state, action, isPending] = useActionState(saveSiteSettings, null);
    const errors = state?.properties;

    return (
        <form action={action} className="grid gap-5">
            <input type="hidden" name="site" value={site.id} />

            <div className="grid items-start gap-5 lg:grid-cols-2 2xl:grid-cols-3">
                <Card size="sm">
                    <CardHeader className="border-b border-border-soft">
                        <CardTitle>Site</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <FieldGroup className="gap-5">
                            <TextField id="settings-name" name="name" label="Site name" defaultValue={site.name} required errors={errors?.name?.errors} />
                            <FieldRow>
                                <TextField id="settings-id" label="Site ID" value={site.code} readOnly disabled />
                                <TextField id="settings-region" label="Region" value={site.region ?? "Not set"} readOnly disabled />
                            </FieldRow>
                        </FieldGroup>
                    </CardContent>
                </Card>

                <Card size="sm">
                    <CardHeader className="border-b border-border-soft">
                        <CardTitle>CCTV evidence</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <FieldGroup className="gap-5">
                            <SettingsSelect id="settings-coverage" name="coverage" label="Recording coverage" items={COVERAGE} defaultValue="incident" />
                            <FieldRow>
                                <TextField id="settings-pre" name="preEvent" type="number" min={0} max={120} label="Seconds before" defaultValue={10} errors={errors?.preEvent?.errors} />
                                <TextField id="settings-post" name="postEvent" type="number" min={0} max={120} label="Seconds after" defaultValue={10} errors={errors?.postEvent?.errors} />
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
                            <SettingsSelect id="settings-mode" name="mode" label="Mode" items={MODES} defaultValue="test" />
                            <TextField id="settings-contact" name="contact" type="email" label="Flight operations contact" defaultValue="test-ops@example.com" errors={errors?.contact?.errors} />
                            <SettingsSelect id="settings-delivery" name="delivery" label="Delivery" items={DELIVERY} defaultValue="email-link" />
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
                                { term: "Connection", detail: site.connection },
                                { term: "Recording", detail: site.recording },
                                { term: "Aerial response", detail: site.aerialPartner ?? "Not set" },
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
                        <DescriptionList items={ACCESS.map((a) => ({ term: a.role, detail: a.name }))} />
                    </CardContent>
                </Card>
            </div>

            <div className="sticky bottom-0 flex flex-wrap items-center justify-end gap-4 border-t border-border-soft bg-background/80 py-4 supports-backdrop-filter:backdrop-blur-md">
                {state?.saved && (
                    <TextSpan variant="success" size="label" font="mono1" className="flex items-center gap-2" role="status">
                        <CheckIcon className="size-3.5" />
                        Saved · demo, not stored yet
                    </TextSpan>
                )}
                <Button type="submit" disabled={isPending}>
                    {isPending ? "Saving…" : "Save changes"}
                </Button>
            </div>
        </form>
    );
}
