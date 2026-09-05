"use client";

import { useState } from "react";

import { Shot, ShotImage } from "@/components/sections/shared";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

const MODES = {
    night: {
        label: "Normal night vision",
    },
    thermal: {
        label: "Thermal",
    },
} as const;

type Mode = keyof typeof MODES;

/** The source's `.vswitch`: one frame, two stacked stills, a mode toggle below. */
export function AerialCameraModes() {
    const [mode, setMode] = useState<Mode>("night");

    return (
        <div className="grid gap-3.5">
            <Shot
                alt="Drone footage of a vehicle at night, switchable between normal night vision and thermal"
                ratio="4/3"
            >
                <ShotImage name="night" active={mode === "night"} />
                <ShotImage name="thermal" active={mode === "thermal"} />
            </Shot>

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
