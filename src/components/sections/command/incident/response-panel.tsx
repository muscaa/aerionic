"use client";

import { useTransition } from "react";
import {
    BatteryMediumIcon,
    BellRingIcon,
    CheckIcon,
    DroneIcon,
    FlashlightIcon,
    MegaphoneIcon,
    PhoneIcon,
    ShieldIcon,
    SirenIcon,
    type LucideIcon,
} from "lucide-react";

import { classifyIncident, requestDrone, requestResponse } from "@/actions/command";
import { cn } from "@shared/shadcn/utils";
import { formatTime } from "@shared/format";
import {
    CLASSIFICATIONS,
    type Classification,
    type DeterrenceRequest,
    type LiveIncident,
    type ResponseRequest,
    type SiteResponseRequest,
} from "@type/command";
import { TextP, TextSpan } from "@/components/typography";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { DescriptionList } from "@/components/sections/shared";
import { DroneStageBadge } from "../shared";
import { ResolveDialog } from "./resolve-dialog";

const DETERRENCE: { kind: DeterrenceRequest; icon: LucideIcon }[] = [
    { kind: "Spotlight", icon: FlashlightIcon },
    { kind: "Voice challenge", icon: MegaphoneIcon },
    { kind: "Drone siren", icon: SirenIcon },
];

const SITE_RESPONSE: { kind: SiteResponseRequest; icon: LucideIcon }[] = [
    { kind: "Site alarm", icon: BellRingIcon },
    { kind: "Dispatch security", icon: ShieldIcon },
    { kind: "Call police", icon: PhoneIcon },
];

const DRONE_STATUS = {
    idle: "Awaiting request",
    requested: "Sent · waiting for flight operations to acknowledge",
    acknowledged: "Acknowledged · the drone is on its way",
    airborne: "On scene · aerial video available",
} as const;

function SectionLabel({ children }: { children: React.ReactNode }) {
    return (
        <TextSpan variant="muted-soft" size="label" font="mono1">
            {children}
        </TextSpan>
    );
}

export interface ResponsePanelProps {
    incident: LiveIncident;
    aerialPartner: string;
    /** where requests go, from the site's settings: "Test recipient" or the flight operations contact */
    requestsTo: string;
    /** Owners follow along; only operators can act. */
    readOnly?: boolean;
}

/**
 * Everything an operator does about a live incident, top to bottom in the
 * order they'd do it: review the event, get the drone up, deter, escalate on
 * the ground, resolve.
 */
export function ResponsePanel({ incident, aerialPartner, requestsTo, readOnly }: ResponsePanelProps) {
    const [isPending, startTransition] = useTransition();
    const { drone } = incident;
    const airborne = drone.stage === "airborne";
    const sent = (kind: ResponseRequest) => incident.requests.find((r) => r.kind === kind);
    const run = (fn: () => Promise<void>) => startTransition(fn);

    return (
        <Card size="sm" className="gap-0">
            <CardHeader className="border-b border-border-soft">
                <CardTitle>Response</CardTitle>
            </CardHeader>

            <CardContent className="grid gap-6 pt-(--card-spacing)">
                <section className="grid gap-3">
                    <SectionLabel>Review</SectionLabel>
                    {readOnly ? (
                        <TextP size="sm">{incident.classification ?? "Not reviewed yet"}</TextP>
                    ) : (
                        <ToggleGroup
                            aria-label="Classify the event"
                            variant="outline"
                            size="sm"
                            spacing={0}
                            className="grid w-full grid-cols-2"
                            value={incident.classification ? [incident.classification] : []}
                            disabled={isPending}
                            onValueChange={(value) => {
                                const [next] = value as Classification[];
                                if (next && next !== incident.classification) run(() => classifyIncident(incident.id, next));
                            }}
                        >
                            {CLASSIFICATIONS.map((c) => (
                                <ToggleGroupItem key={c} value={c} className="w-full">
                                    {c}
                                </ToggleGroupItem>
                            ))}
                        </ToggleGroup>
                    )}
                </section>

                <Separator variant="soft" />

                <section className="grid gap-4">
                    <SectionLabel>Aerial response</SectionLabel>
                    <div className="flex flex-wrap items-center justify-between gap-3 border border-border px-4 py-3">
                        <span className="flex items-center gap-2.5 font-heading text-h4 text-foreground">
                            <DroneIcon className="size-4 text-primary" />
                            {drone.unit}
                        </span>
                        <span className="flex items-center gap-3">
                            <DroneStageBadge stage={drone.stage} />
                            <span className="flex items-center gap-1.5 font-mono text-label text-muted-foreground">
                                <BatteryMediumIcon className="size-4" />
                                {drone.battery}%
                            </span>
                        </span>
                    </div>
                    <DescriptionList
                        items={[
                            { term: "Destination", detail: `${incident.zone} inspection` },
                            { term: "Flown by", detail: aerialPartner },
                            { term: "Requests go to", detail: requestsTo },
                        ]}
                    />
                    {!readOnly && drone.stage === "idle" ? (
                        <Button size="lg" className="w-full" disabled={isPending} onClick={() => run(() => requestDrone(incident.id))}>
                            <DroneIcon data-icon="inline-start" />
                            Request drone
                        </Button>
                    ) : null}
                    <TextP variant="muted" size="sm" className="text-center">
                        {DRONE_STATUS[drone.stage]}
                    </TextP>
                </section>

                <Separator variant="soft" />

                <section className="grid gap-3">
                    <SectionLabel>Drone deterrence</SectionLabel>
                    <div className="grid grid-cols-3 gap-2">
                        {DETERRENCE.map(({ kind, icon: Icon }) => {
                            const request = sent(kind);
                            return (
                                <button
                                    key={kind}
                                    type="button"
                                    disabled={readOnly || !airborne || !!request || isPending}
                                    onClick={() => run(() => requestResponse(incident.id, kind))}
                                    className={cn(
                                        "grid min-h-24 justify-items-center gap-2 border border-border bg-foreground/[0.015] px-2 py-3 text-center text-sm text-foreground-soft transition-colors duration-300 ease-brand enabled:hover:border-input-hover enabled:hover:bg-primary/8 disabled:cursor-not-allowed",
                                        !airborne && !request && "opacity-50",
                                        request && "border-color2-line bg-color2-background text-success"
                                    )}
                                >
                                    {request ? <CheckIcon className="size-5" /> : <Icon className="size-5" />}
                                    <span className="leading-tight">{kind}</span>
                                    {request && <span className="font-mono text-label">{formatTime(request.at)}</span>}
                                </button>
                            );
                        })}
                    </div>
                    {!airborne && (
                        <TextP variant="muted-soft" size="sm" className="text-center">
                            Available once the drone is on scene.
                        </TextP>
                    )}
                </section>

                <Separator variant="soft" />

                <section className="grid gap-3">
                    <SectionLabel>Site response</SectionLabel>
                    {SITE_RESPONSE.map(({ kind, icon: Icon }) => {
                        const request = sent(kind);
                        const police = kind === "Call police";
                        return (
                            <Button
                                key={kind}
                                variant="outline"
                                disabled={readOnly || !!request || isPending}
                                onClick={() => run(() => requestResponse(incident.id, kind))}
                                className={cn(
                                    "w-full justify-between",
                                    police && !request && "border-color4-line text-destructive hover:bg-color4-background",
                                    request && "border-color2-line text-success disabled:opacity-100"
                                )}
                            >
                                <span className="flex items-center gap-3">
                                    {request ? <CheckIcon /> : <Icon />}
                                    {kind}
                                </span>
                                {request && <Badge variant="ghost" className="text-success">{formatTime(request.at)}</Badge>}
                            </Button>
                        );
                    })}
                </section>

                {!readOnly && (
                    <>
                        <Separator variant="soft" />
                        <ResolveDialog incidentId={incident.id} classification={incident.classification} />
                    </>
                )}
            </CardContent>
        </Card>
    );
}
