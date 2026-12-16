"use client";

import { MonitorPlayIcon } from "lucide-react";

import type { Camera } from "@type/command";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { CameraStateBadge } from "../shared";
import { CameraPlayer } from "./camera-player";

/** A "Live" button that opens the camera's live view. The stream only plays while the dialog is open. */
export function CameraLiveDialog({ camera, siteName }: { camera: Camera; siteName: string }) {
    return (
        <Dialog>
            <DialogTrigger render={<Button variant="ghost" size="icon" className="px-0" aria-label={`Watch ${camera.zone} live`} />}>
                <MonitorPlayIcon />
            </DialogTrigger>
            <DialogContent className="gap-5 sm:max-w-4xl">
                <DialogHeader>
                    <DialogTitle className="flex flex-wrap items-center gap-3">
                        {camera.zone}
                        <CameraStateBadge state={camera.state} />
                    </DialogTitle>
                    <DialogDescription>
                        {[siteName, camera.code, camera.model].filter(Boolean).join(" · ")}
                    </DialogDescription>
                </DialogHeader>
                <CameraPlayer cameraId={camera.id} title={`Live view of ${camera.zone} at ${siteName}`} />
            </DialogContent>
        </Dialog>
    );
}
