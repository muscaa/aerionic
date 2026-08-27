"use client";

import { useState } from "react";
import { Plate } from "@/components/sections/shared";
import { AerialHold } from "./solutions-diagrams";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

const MODES = {
    optical: {
        label: "Optical spotlight",
        tone: "primary",
        caption:
            "Optical · spotlight — high-output illumination holding on the contact",
    },
    thermal: {
        label: "Thermal vision",
        tone: "warning",
        caption: "Thermal · heat signature separated from the background",
    },
} as const;

type Mode = keyof typeof MODES;

/** The source's `.vistabs` switch over the aerial plate. */
export function AerialCameraModes() {
    const [mode, setMode] = useState<Mode>("optical");
    const active = MODES[mode];

    return (
        <div className="grid gap-3.5">
            <Plate
                diagram={<AerialHold tone={active.tone} />}
                tone={active.tone}
                // caption={active.caption}
            />
            <ToggleGroup
                aria-label="Camera mode"
                value={[mode]}
                onValueChange={(value) => {
                    // Re-pressing the active tab clears the group; keep a mode selected.
                    const [next] = value as Mode[];
                    if (next) setMode(next);
                }}
            >
                {(Object.keys(MODES) as Mode[]).map((key) => (
                    <ToggleGroupItem
                        key={key}
                        value={key}
                        variant={key === "thermal" ? "warning" : "outline"}
                    >
                        {MODES[key].label}
                    </ToggleGroupItem>
                ))}
            </ToggleGroup>
        </div>
    );
}
