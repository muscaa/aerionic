import { PhoneIcon } from "lucide-react";

import { Link } from "@/components/link";
import { TextP } from "@/components/typography";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

// TODO: replace with the real control room line before launch.
const CONTROL_ROOM = { display: "0800 000 0000", tel: "+448000000000" } as const;

export function ControlRoom() {
    return (
        <Card size="sm">
            <CardHeader className="border-b border-border-soft">
                <CardTitle>Need to talk to us?</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4">
                <TextP variant="muted" size="sm">
                    Our control room is staffed around the clock on{" "}
                    <span className="font-mono text-foreground">{CONTROL_ROOM.display}</span>.
                </TextP>
                <Button
                    variant="outline"
                    className="w-full"
                    render={(
                        <Link href={`tel:${CONTROL_ROOM.tel}`}>
                            <PhoneIcon data-icon="inline-start" />
                            Contact the control room
                        </Link>
                    )}
                />
            </CardContent>
        </Card>
    );
}
