"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { CopyIcon, ServerIcon } from "lucide-react";

import { connectSiteServer, disconnectSiteServer } from "@/actions/agents";
import { formatDate, formatTime } from "@shared/format";
import type { SiteServerStatus } from "@type/command";
import { TextP } from "@/components/typography";
import { Badge } from "@/components/ui/badge";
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
import { FieldError } from "@/components/ui/field";
import { DescriptionList } from "@/components/sections/shared";
import { StatusDot } from "../shared";

const destructive = "border-color4-line text-destructive hover:bg-color4-background hover:text-destructive";

function statusBadge(status: SiteServerStatus) {
    if (!status.connected) return <Badge variant="outline"><StatusDot />Not connected</Badge>;
    if (status.online) return <Badge variant="success"><StatusDot />Online</Badge>;
    if (status.lastSeenAt === null) return <Badge variant="warning"><StatusDot />Waiting for it</Badge>;
    return <Badge variant="destructive"><StatusDot />Offline</Badge>;
}

/** The new key, shown once, as the lines the agent's env file needs. */
function KeyDialog({ env, onClose }: { env: string; onClose: () => void }) {
    return (
        <Dialog open onOpenChange={(open) => !open && onClose()}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Site server key</DialogTitle>
                    <DialogDescription>
                        Put these in the site server&apos;s agent settings (docker/site/agent.env), then start it. This is the
                        only time the key is shown: if it&apos;s lost, replace it.
                    </DialogDescription>
                </DialogHeader>
                <pre className="border border-border-soft bg-muted p-4 font-mono text-xs break-all whitespace-pre-wrap select-all">{env}</pre>
                <DialogFooter className="mt-4">
                    <Button
                        variant="outline"
                        onClick={() => {
                            void navigator.clipboard.writeText(env).then(() => toast.success("Copied."));
                        }}
                    >
                        <CopyIcon data-icon="inline-start" />
                        Copy
                    </Button>
                    <Button onClick={onClose}>Done</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

export interface SiteServerCardProps {
    siteId: string;
    status: SiteServerStatus;
    /** admins connect and disconnect servers; operators see how it's doing */
    canManage: boolean;
}

/**
 * The machine at the site that runs its cameras' streaming and AI, and the agent that connects it to Aerionic:
 * whether it's calling in, and its key.
 */
export function SiteServerCard({ siteId, status, canManage }: SiteServerCardProps) {
    const [isPending, startTransition] = useTransition();
    const [env, setEnv] = useState<string>();
    const [confirm, setConfirm] = useState<"replace" | "disconnect">();
    const [error, setError] = useState<string>();

    const connect = () => startTransition(async () => {
        setConfirm(undefined);
        const result = await connectSiteServer(siteId);
        if ("error" in result) {
            setError(result.error);
            return;
        }
        setError(undefined);
        setEnv(`AERIONIC_URL=${result.url}\nAERIONIC_AGENT_KEY=${result.key}`);
    });
    const disconnect = () => startTransition(async () => {
        await disconnectSiteServer(siteId);
        setConfirm(undefined);
        toast.success("Site server disconnected.");
    });

    return (
        <Card size="sm">
            <CardHeader className="border-b border-border-soft">
                <CardTitle className="flex items-center gap-2">
                    <ServerIcon className="size-4" />
                    Site server
                </CardTitle>
                <CardAction>{statusBadge(status)}</CardAction>
            </CardHeader>
            <CardContent className="grid gap-5">
                {status.connected ? (
                    <DescriptionList
                        items={[
                            {
                                term: "Last report",
                                detail: status.lastSeenAt ? `${formatDate(status.lastSeenAt)}, ${formatTime(status.lastSeenAt)}` : "Not yet",
                            },
                            { term: "Agent", detail: status.version ?? "—" },
                        ]}
                    />
                ) : (
                    <TextP variant="muted" size="sm">
                        Runs the site&apos;s camera streaming and AI, and sends alarms and evidence to Aerionic. Connect one to
                        get its key.
                    </TextP>
                )}
                {canManage && (
                    <div className="flex flex-wrap gap-2">
                        <Button
                            variant="outline"
                            size="sm"
                            disabled={isPending}
                            onClick={() => (status.connected ? setConfirm("replace") : connect())}
                        >
                            {status.connected ? "Replace key" : isPending ? "Connecting…" : "Connect site server"}
                        </Button>
                        {status.connected && (
                            <Button variant="outline" size="sm" className={destructive} disabled={isPending} onClick={() => setConfirm("disconnect")}>
                                Disconnect
                            </Button>
                        )}
                    </div>
                )}
                {error && <FieldError>{error}</FieldError>}
            </CardContent>

            {confirm && (
                <Dialog open onOpenChange={(open) => !open && setConfirm(undefined)}>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>{confirm === "replace" ? "Replace the site server's key?" : "Disconnect the site server?"}</DialogTitle>
                            <DialogDescription>
                                {confirm === "replace"
                                    ? "The current key stops working at once: the site server is cut off until it has the new one."
                                    : "Its key stops working at once: no alarms or evidence from this site until a server is connected again."}
                            </DialogDescription>
                        </DialogHeader>
                        <DialogFooter className="mt-4">
                            <Button
                                variant="outline"
                                className={destructive}
                                disabled={isPending}
                                onClick={confirm === "replace" ? connect : disconnect}
                            >
                                {isPending ? "Working…" : confirm === "replace" ? "Replace key" : "Disconnect"}
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            )}
            {env && <KeyDialog env={env} onClose={() => setEnv(undefined)} />}
        </Card>
    );
}
