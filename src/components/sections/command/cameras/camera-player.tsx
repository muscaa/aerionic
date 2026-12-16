"use client";

import { useEffect, useState } from "react";
import { VideoOffIcon } from "lucide-react";

import { prepareStream, type StreamResult } from "@/actions/cameras";
import { cn } from "@shared/shadcn/utils";
import { TextP } from "@/components/typography";

/** Whether the browser will refuse to load `url` in a frame here: an http:// page inside an https:// one. */
function blockedAsMixedContent(url: string) {
    return window.location.protocol === "https:" && url.startsWith("http:");
}

export interface CameraPlayerProps {
    cameraId: string;
    /** for assistive tech: what the video shows */
    title: string;
    className?: string;
}

/**
 * A camera's live view, 16:9. The streaming server's WebRTC player runs in an iframe: the app only asks which page to
 * load, so the camera's address never reaches whoever is watching.
 */
export function CameraPlayer({ cameraId, title, className }: CameraPlayerProps) {
    const [result, setResult] = useState<StreamResult & { for: string }>();

    useEffect(() => {
        let cancelled = false;
        prepareStream(cameraId).then((next) => {
            if (!cancelled) setResult({ ...next, for: cameraId });
        });
        return () => {
            cancelled = true;
        };
    }, [cameraId]);

    // a result for another camera is as good as none: the player starts over when the camera changes
    const fetched = result?.for === cameraId ? result : undefined;
    // browsers block a plain-HTTP player inside an HTTPS page and show nothing at all: say why instead
    const current = fetched && "url" in fetched && blockedAsMixedContent(fetched.url)
        ? { error: "The streaming server is plain HTTP and this page is HTTPS, so the browser blocks the video. Serve MediaMTX's player over HTTPS (MEDIAMTX_WEBRTC_URL=https://…)." }
        : fetched;

    return (
        <div className={cn("relative aspect-video overflow-hidden bg-black", className)}>
            {current && "url" in current ? (
                <iframe
                    src={current.url}
                    title={title}
                    allow="autoplay; fullscreen; picture-in-picture"
                    allowFullScreen
                    className="absolute inset-0 size-full border-0"
                />
            ) : (
                <div className="absolute inset-0 grid place-items-center px-8 text-center">
                    {current && "error" in current ? (
                        <div className="grid max-w-sm justify-items-center gap-3">
                            <VideoOffIcon className="size-7 text-muted-foreground-soft" />
                            <TextP variant="muted" size="sm">{current.error}</TextP>
                        </div>
                    ) : (
                        <TextP variant="muted" size="sm" className="animate-pulse">Connecting…</TextP>
                    )}
                </div>
            )}
        </div>
    );
}
