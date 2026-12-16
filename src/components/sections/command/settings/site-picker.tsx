"use client";

import { useRouter } from "next/navigation";

import { toHref } from "@shared/routing";
import type { Property } from "@type/command";
import { Field, FieldLabel } from "@/components/ui/field";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

export interface SitePickerProps {
    sites: readonly Pick<Property, "id" | "code" | "name">[];
    value: string;
}

/** Which site's settings are open; kept in `?site=` so it can be linked to. */
export function SitePicker({ sites, value }: SitePickerProps) {
    const router = useRouter();
    const items = sites.map((s) => ({ value: s.id, label: `${s.name} · ${s.code}` }));

    return (
        <Field className="max-w-md">
            <FieldLabel htmlFor="settings-site">Site</FieldLabel>
            <Select
                items={items}
                value={value}
                onValueChange={(next) => {
                    if (next && next !== value) router.replace(toHref("/command/settings", [["site", next]]), { scroll: false });
                }}
            >
                <SelectTrigger id="settings-site">
                    <SelectValue />
                </SelectTrigger>
                <SelectContent>
                    {items.map((s) => (
                        <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
                    ))}
                </SelectContent>
            </Select>
        </Field>
    );
}
