import { ArrowRightIcon } from "lucide-react";

import type { LiveIncident } from "@type/command";
import { Link } from "@/components/link";
import { TextP, TextSpan } from "@/components/typography";
import { Button } from "@/components/ui/button";
import { ElapsedTime } from "../shared";

/** Tells an owner an incident is being handled at their property right now. */
export function LiveBanner({ incident, now }: { incident: LiveIncident; now: number }) {
    return (
        <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-4 border border-color4-line bg-color4-background px-5 py-4">
            <div className="flex items-center gap-4">
                <span aria-hidden="true" className="size-2.5 rotate-45 animate-pulse bg-destructive" />
                <div className="grid gap-1">
                    <TextSpan variant="destructive" size="label" font="mono1">
                        Incident in progress · {incident.id}
                    </TextSpan>
                    <TextP size="sm" variant="foreground">
                        {incident.type} at the {incident.zone}. Our operators are handling it —{" "}
                        <ElapsedTime since={incident.openedAt} now={now} className="font-mono tabular-nums" /> so far.
                    </TextP>
                </div>
            </div>
            <Button
                variant="outline"
                size="sm"
                render={(
                    <Link to={`/command/incidents/${incident.id}`}>
                        Follow it live
                        <ArrowRightIcon data-icon="inline-end" />
                    </Link>
                )}
            />
        </div>
    );
}
