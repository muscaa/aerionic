"use client";

import { DroneIcon, VideoIcon } from "lucide-react";

import type { LiveIncident } from "@type/command";
import { TextP, TextSpan } from "@/components/typography";
import { Card, CardAction, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Shot } from "@/components/sections/shared";
import { droneStageLabel } from "../shared";
import { CameraPlayer } from "../cameras";
import { CctvStill } from "./cctv-still";

const STANDBY = {
    idle: "Drone on standby. Request it from the response panel to get an aerial view.",
    requested: "Request sent. Waiting for flight operations to acknowledge.",
    acknowledged: "Acknowledged by flight operations. The drone is on its way.",
    airborne: "",
} as const;

/** The camera and the drone, one tab each, like the operator's video wall. The drone's view is still a mock-up. */
export function LiveFeeds({ incident }: { incident: LiveIncident }) {
    const { drone } = incident;
    const scene = {
        id: incident.id,
        cameraId: incident.cameraId,
        zone: incident.zone,
        at: incident.openedAt,
        vehicle: incident.classification === "Vehicle",
    };

    return (
        <Tabs defaultValue="cctv" className="gap-4">
            <TabsList>
                <TabsTrigger value="cctv">
                    <VideoIcon data-icon="inline-start" />
                    CCTV
                </TabsTrigger>
                <TabsTrigger value="drone">
                    <DroneIcon data-icon="inline-start" />
                    Drone · {droneStageLabel(drone.stage)}
                </TabsTrigger>
            </TabsList>

            <TabsContent value="cctv">
                <Card size="sm" className="gap-0 pb-0">
                    <CardHeader className="border-b border-border-soft">
                        <CardTitle>{incident.cameraId} · {incident.zone}</CardTitle>
                        <CardAction className="flex items-center gap-2 font-mono text-label text-destructive uppercase">
                            <span aria-hidden="true" className="size-2 animate-pulse rounded-full bg-destructive" />
                            Recording
                        </CardAction>
                    </CardHeader>
                    {/* the camera's real stream when the incident came from one; a still for the whole site */}
                    {incident.cameraRef ? (
                        <CameraPlayer cameraId={incident.cameraRef} title={`Live view from ${incident.cameraId} at the ${incident.zone}`} />
                    ) : (
                        <Shot alt={`Live view from ${incident.cameraId} at the ${incident.zone}`} ratio="16/9" className="border-0 bg-background">
                            <CctvStill {...scene} status="LIVE" className="absolute inset-0" />
                        </Shot>
                    )}
                </Card>
            </TabsContent>

            <TabsContent value="drone">
                <Card size="sm" className="gap-0 pb-0">
                    <CardHeader className="border-b border-border-soft">
                        <CardTitle>{drone.unit}</CardTitle>
                        <CardAction>
                            <TextSpan variant="muted-soft" size="label" font="mono1">
                                {droneStageLabel(drone.stage)}
                            </TextSpan>
                        </CardAction>
                    </CardHeader>
                    {drone.stage === "airborne" ? (
                        <Shot alt={`Aerial thermal view over the ${incident.zone}`} ratio="16/9" className="border-0 bg-background">
                            <CctvStill {...scene} aerial status="LIVE" className="absolute inset-0" />
                        </Shot>
                    ) : (
                        <div className="grid aspect-video place-items-center bg-background px-8 text-center">
                            <div className="grid max-w-sm justify-items-center gap-4">
                                <DroneIcon className="size-8 text-muted-foreground-soft" />
                                <TextP variant="muted" size="sm">{STANDBY[drone.stage]}</TextP>
                            </div>
                        </div>
                    )}
                </Card>
            </TabsContent>
        </Tabs>
    );
}
