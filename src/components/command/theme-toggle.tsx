"use client";

import { useSyncExternalStore } from "react";
import { MoonIcon, SunIcon } from "lucide-react";
import { useTheme } from "next-themes";

import { Button } from "@/components/ui/button";

const subscribe = () => () => {};

/** Light / dark switch for the portal; next-themes stores the choice. */
export function ThemeToggle({ className }: { className?: string }) {
    const { resolvedTheme, setTheme } = useTheme();
    // the theme is only known in the browser, so the server renders the dark-mode icon
    const mounted = useSyncExternalStore(subscribe, () => true, () => false);
    const dark = !mounted || resolvedTheme !== "light";

    const label = dark ? "Switch to light mode" : "Switch to dark mode";
    const Icon = dark ? SunIcon : MoonIcon;

    return (
        <Button
            variant="ghost"
            size="icon-sm"
            aria-label={label}
            title={label}
            onClick={() => setTheme(dark ? "light" : "dark")}
            className={className}
        >
            <Icon />
        </Button>
    );
}
