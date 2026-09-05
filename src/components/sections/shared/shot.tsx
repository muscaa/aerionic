import Image from "next/image";

import { cn } from "@shared/shadcn/utils";

/**
 * Per-image grading from the source, so bright daylight stock still sits in the
 * dark palette, plus the lift each one gets on hover. Keyed by the file's
 * basename; anything unlisted uses the defaults below.
 */
const GRADES: Record<string, { rest: string; hover: string }> = {
    estate: {
        rest: "saturate-[.6] contrast-[1.06] brightness-90",
        hover: "group-hover/shot:saturate-[.95] group-hover/shot:brightness-[1.12]",
    },
    turbine: {
        rest: "saturate-[.68] contrast-[1.06]",
        hover: "group-hover/shot:saturate-[.95] group-hover/shot:brightness-[1.12]",
    },
    drones: {
        rest: "saturate-[.75] contrast-[1.05]",
        hover: "group-hover/shot:saturate-[.95] group-hover/shot:brightness-[1.12]",
    },
    silos: {
        rest: "saturate-[.72] contrast-[1.05] brightness-[.98]",
        hover: "group-hover/shot:saturate-[.95] group-hover/shot:brightness-[1.12]",
    },
    k9: {
        rest: "saturate-[.76] contrast-[1.04] brightness-[.96]",
        hover: "group-hover/shot:saturate-[.95] group-hover/shot:brightness-[1.12]",
    },
    cars: {
        rest: "saturate-[.78] contrast-[1.04]",
        hover: "group-hover/shot:saturate-[.95] group-hover/shot:brightness-[1.12]",
    },
    construction: {
        rest: "saturate-[.68] contrast-[1.05] brightness-[.92]",
        hover: "group-hover/shot:saturate-[.9] group-hover/shot:brightness-[1.06]",
    },
    night: {
        rest: "contrast-[1.05] brightness-[1.28]",
        hover: "group-hover/shot:contrast-[1.05] group-hover/shot:brightness-[1.4]",
    },
    thermal: {
        rest: "contrast-[1.02] brightness-[1.06]",
        hover: "group-hover/shot:contrast-[1.02] group-hover/shot:brightness-[1.15]",
    },
};

const DEFAULT_GRADE = {
    rest: "saturate-[.92] contrast-[1.04] brightness-[1.02]",
    hover: "group-hover/shot:saturate-100 group-hover/shot:contrast-[1.04] group-hover/shot:brightness-[1.14]",
};

export interface ShotImageProps {
    /** Basename in `public/shots`, e.g. `crew`. */
    name: string;
    /** Stacked layers fade between each other; a lone layer is always active. */
    active?: boolean;
    priority?: boolean;
}

export function ShotImage({ name, active = true, priority }: ShotImageProps) {
    const grade = GRADES[name] ?? DEFAULT_GRADE;

    return (
        <Image
            src={`/shots/${name}.webp`}
            alt=""
            fill
            priority={priority}
            sizes="(min-width: 1024px) 45vw, 100vw"
            className={cn(
                // rests just past the frame so the hover zoom has somewhere to go
                "scale-[1.02] object-cover transition-all duration-700 ease-brand group-hover/shot:scale-[1.065]",
                grade.rest,
                grade.hover,
                active ? "opacity-100" : "opacity-0"
            )}
        />
    );
}

export interface ShotProps {
    /** Described for assistive tech; the frame itself is `role="img"`. */
    alt: string;
    ratio?: "4/3" | "3/2" | "16/9";
    className?: string;
    children: React.ReactNode;
}

const RATIOS = {
    "4/3": "aspect-4/3",
    "3/2": "aspect-3/2",
    "16/9": "aspect-16/9",
} as const;

/**
 * The source's `.shot`: a photograph behind a scrim, framed by corner reticle
 * ticks, that pushes in slightly on hover.
 */
export function Shot({ alt, ratio = "3/2", className, children }: ShotProps) {
    return (
        <div
            role="img"
            aria-label={alt}
            className={cn(
                "group/shot relative isolate overflow-hidden border border-border bg-[#08101D]",
                RATIOS[ratio],
                className
            )}
        >
            {children}

            {/* scrim: darkens top and bottom, with a faint blue pool upper-right */}
            <span
                aria-hidden="true"
                className="absolute inset-0 z-10 bg-[linear-gradient(180deg,rgba(5,10,18,.18)_0%,rgba(5,10,18,0)_42%,rgba(5,10,18,.58)_100%),linear-gradient(90deg,rgba(8,16,30,.26),transparent_56%),radial-gradient(120%_90%_at_70%_20%,rgba(47,125,246,.10),transparent_68%)] shadow-[inset_0_0_80px_10px_rgba(5,10,18,.32)]"
            />

            {/* corner ticks */}
            <span aria-hidden="true" className="absolute inset-2.5 z-20">
                {[
                    "top-0 left-0 border-r-0 border-b-0",
                    "top-0 right-0 border-l-0 border-b-0",
                    "bottom-0 left-0 border-r-0 border-t-0",
                    "bottom-0 right-0 border-l-0 border-t-0",
                ].map((corner) => (
                    <span
                        key={corner}
                        className={cn(
                            "absolute size-4 border border-[rgba(140,185,245,.34)]",
                            corner
                        )}
                    />
                ))}
            </span>
        </div>
    );
}
