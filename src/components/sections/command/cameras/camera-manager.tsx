"use client";

import { useActionState, useState, useTransition } from "react";
import { toast } from "sonner";
import { CctvIcon, PencilIcon, PlusIcon, Trash2Icon } from "lucide-react";

import { addCamera, deleteCamera, updateCamera, type CameraFormState } from "@/actions/cameras";
import type { Camera, CameraStreams } from "@type/command";
import { keepValues } from "@/hooks/keep-values";
import { TextP } from "@/components/typography";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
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
import { FieldRow, TextField } from "@/components/sections/shared";
import { CameraStateBadge } from "../shared";
import { CameraLiveDialog } from "./camera-live-dialog";

const destructive = "border-color4-line text-destructive hover:bg-color4-background hover:text-destructive";

interface CameraDialogProps {
    siteId: string;
    /** the camera to edit; adds one without it */
    camera?: Camera;
    /** the camera's saved stream addresses, when editing */
    streams?: CameraStreams;
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

/** Where it looks, its model and its RTSP addresses. */
function CameraDialog({ siteId, camera, streams, open, onOpenChange }: CameraDialogProps) {
    const [state, action, isPending] = useActionState(async (previous: unknown, formData: FormData) => {
        const next: CameraFormState = await (camera ? updateCamera : addCamera)(previous, formData);
        if (next.saved) {
            onOpenChange(false);
            toast.success(camera ? "Camera saved. The site server picks it up in a few seconds." : "Camera added. The site server picks it up in a few seconds.");
        }
        return next;
    }, null);
    const errors = state?.properties;

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>{camera ? `Edit ${camera.code}` : "Add camera"}</DialogTitle>
                    <DialogDescription>
                        Only operators and admins see the stream address; owners can watch but never get it.
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={keepValues(action)}>
                    {camera ? <input type="hidden" name="id" value={camera.id} /> : <input type="hidden" name="siteId" value={siteId} />}
                    <FieldGroup className="gap-5">
                        <FieldRow>
                            <TextField
                                id="camera-zone"
                                name="zone"
                                label="Where it looks"
                                placeholder="Main gate"
                                defaultValue={camera?.zone}
                                maxLength={80}
                                required
                                errors={errors?.zone?.errors}
                            />
                            <TextField
                                id="camera-model"
                                name="model"
                                label="Model"
                                placeholder="Optional"
                                defaultValue={camera?.model ?? ""}
                                maxLength={80}
                                errors={errors?.model?.errors}
                            />
                        </FieldRow>
                        <TextField
                            id="camera-stream"
                            name="streamUrl"
                            label="RTSP address"
                            placeholder="rtsp://user:password@192.168.1.20:554/stream1"
                            defaultValue={streams?.streamUrl}
                            description="The full stream, from the camera's or recorder's network settings, credentials included. Watched live, and what incident clips are cut from."
                            autoComplete="off"
                            spellCheck={false}
                            required
                            errors={errors?.streamUrl?.errors}
                        />
                        <TextField
                            id="camera-detect-stream"
                            name="detectStreamUrl"
                            label="Detection stream"
                            placeholder="Optional: rtsp://user:password@192.168.1.20:554/stream2"
                            defaultValue={streams?.detectStreamUrl ?? ""}
                            description="A smaller stream from the same camera for the AI to watch, e.g. a Reolink's _sub. Without it, the AI watches the full stream, which takes much more of the site server."
                            autoComplete="off"
                            spellCheck={false}
                            errors={errors?.detectStreamUrl?.errors}
                        />
                        {state?.error && <FieldError>{state.error}</FieldError>}
                    </FieldGroup>
                    <DialogFooter className="mt-8">
                        <Button type="submit" disabled={isPending}>
                            {isPending ? "Saving…" : camera ? "Save" : "Add camera"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

function DeleteCameraDialog({ camera, open, onOpenChange }: { camera: Camera; open: boolean; onOpenChange: (open: boolean) => void }) {
    const [isPending, startTransition] = useTransition();

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Remove {camera.code}?</DialogTitle>
                    <DialogDescription>
                        {camera.zone} stops streaming to Aerionic. Incidents already recorded keep their reference to it.
                    </DialogDescription>
                </DialogHeader>
                <DialogFooter className="mt-4">
                    <Button
                        variant="outline"
                        className={destructive}
                        disabled={isPending}
                        onClick={() => startTransition(async () => {
                            await deleteCamera(camera.id);
                            onOpenChange(false);
                            toast.success(`Removed ${camera.code}.`);
                        })}
                    >
                        {isPending ? "Removing…" : "Remove camera"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

export interface CameraManagerProps {
    siteId: string;
    siteName: string;
    cameras: Camera[];
    /** each camera's stream addresses, by id, for editing them */
    streamUrls: Record<string, CameraStreams>;
}

/** A site's cameras on its settings page: watching, adding, editing and removing them. */
export function CameraManager({ siteId, siteName, cameras, streamUrls }: CameraManagerProps) {
    const [dialog, setDialog] = useState<{ kind: "add" } | { kind: "edit" | "delete"; camera: Camera }>();
    const close = (open: boolean) => {
        if (!open) setDialog(undefined);
    };

    return (
        <Card size="sm">
            <CardHeader className="border-b border-border-soft">
                <CardTitle>Cameras</CardTitle>
                <CardAction>
                    <Button variant="outline" size="xs" onClick={() => setDialog({ kind: "add" })}>
                        <PlusIcon data-icon="inline-start" />
                        Add camera
                    </Button>
                </CardAction>
            </CardHeader>
            <CardContent>
                {cameras.length ? (
                    <ItemGroup className="gap-0 has-data-[size=sm]:gap-0">
                        {cameras.map((camera) => (
                            <Item key={camera.id} role="listitem" variant="list" size="sm" className="first:pt-0 last:pb-0">
                                <ItemMedia variant="icon">
                                    <CctvIcon />
                                </ItemMedia>
                                <ItemContent>
                                    <ItemTitle>
                                        {camera.zone}
                                        <CameraStateBadge state={camera.state} />
                                    </ItemTitle>
                                    <ItemDescription>{[camera.code, camera.model].filter(Boolean).join(" · ")}</ItemDescription>
                                </ItemContent>
                                <ItemActions className="gap-0">
                                    <CameraLiveDialog camera={camera} siteName={siteName} />
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="px-0"
                                        aria-label={`Edit ${camera.zone}`}
                                        onClick={() => setDialog({ kind: "edit", camera })}
                                    >
                                        <PencilIcon />
                                    </Button>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="px-0 text-destructive hover:text-destructive"
                                        aria-label={`Remove ${camera.zone}`}
                                        onClick={() => setDialog({ kind: "delete", camera })}
                                    >
                                        <Trash2Icon />
                                    </Button>
                                </ItemActions>
                            </Item>
                        ))}
                    </ItemGroup>
                ) : (
                    <TextP variant="muted" size="sm">No cameras yet. Add one with its RTSP address to watch it live.</TextP>
                )}
            </CardContent>

            {/* keyed by camera, so each opens with its own values */}
            <CameraDialog
                key={dialog && dialog.kind !== "add" ? dialog.camera.id : "add"}
                siteId={siteId}
                camera={dialog?.kind === "edit" ? dialog.camera : undefined}
                streams={dialog?.kind === "edit" ? streamUrls[dialog.camera.id] : undefined}
                open={dialog?.kind === "add" || dialog?.kind === "edit"}
                onOpenChange={close}
            />
            {dialog?.kind === "delete" && <DeleteCameraDialog camera={dialog.camera} open onOpenChange={close} />}
        </Card>
    );
}
