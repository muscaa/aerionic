import { cn } from "@shared/shadcn/utils";
import { formatDate, formatTimeSeconds } from "@shared/format";
import { hash, seeded } from "@shared/random";
import type { Incident } from "@type/command";

const WIDTH = 800;
const HEIGHT = 450;

export interface CctvStillProps {
    incident: Incident;
    className?: string;
}

/**
 * A stand-in still from the incident's camera — fence line, lamp, the subject
 * and its detection box — drawn from the incident's id so it never changes.
 * Replace with the real frame once footage is served.
 */
export function CctvStill({ incident, className }: CctvStillProps) {
    const random = seeded(hash(incident.id));
    const horizon = HEIGHT * 0.5;
    const x = WIDTH * (0.3 + random() * 0.4);
    const vehicle = incident.outcome === "Authorised vehicle";
    const ids = { sky: `sky-${incident.id}`, glow: `glow-${incident.id}` };

    return (
        <svg
            viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
            preserveAspectRatio="xMidYMid slice"
            aria-hidden="true"
            className={cn("block size-full", className)}
        >
            <defs>
                <linearGradient id={ids.sky} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="var(--void)" />
                    <stop offset="1" stopColor="var(--panel-2)" />
                </linearGradient>
                <radialGradient id={ids.glow}>
                    <stop offset="0" stopColor="var(--amber)" stopOpacity="0.35" />
                    <stop offset="1" stopColor="var(--amber)" stopOpacity="0" />
                </radialGradient>
            </defs>

            <rect width={WIDTH} height={HEIGHT} fill={`url(#${ids.sky})`} />
            <rect y={horizon + 16} width={WIDTH} height={HEIGHT - horizon} className="fill-card" />
            {/* the track receding towards the fence */}
            <polygon
                points={`${WIDTH * 0.1},${HEIGHT} ${WIDTH * 0.9},${HEIGHT} ${WIDTH * 0.62},${horizon + 16} ${WIDTH * 0.38},${horizon + 16}`}
                className="fill-muted"
            />

            <g strokeWidth={2} className="stroke-input-hover">
                {Array.from({ length: Math.floor(WIDTH / 26) + 1 }, (_, i) => (
                    <line key={i} x1={i * 26} y1={horizon - 30} x2={i * 26} y2={horizon + 16} />
                ))}
                <line x1={0} y1={horizon - 26} x2={WIDTH} y2={horizon - 26} />
                <line x1={0} y1={horizon + 10} x2={WIDTH} y2={horizon + 10} />
            </g>

            <rect x={WIDTH * 0.06} y={horizon - 90} width={WIDTH * 0.2} height={64} className="fill-secondary stroke-border" />
            <circle cx={WIDTH * 0.8} cy={horizon - 60} r={110} fill={`url(#${ids.glow})`} />
            <rect x={WIDTH * 0.795} y={horizon - 60} width={5} height={48} className="fill-input-hover" />

            {vehicle ? (
                <g className="fill-muted-foreground-soft">
                    <rect x={x - 50} y={horizon + 40} width={100} height={36} />
                    <rect x={x - 30} y={horizon + 24} width={58} height={22} className="fill-input-hover" />
                    <circle cx={x - 30} cy={horizon + 78} r={10} className="fill-background" />
                    <circle cx={x + 30} cy={horizon + 78} r={10} className="fill-background" />
                </g>
            ) : (
                <g className="fill-muted-foreground">
                    <ellipse cx={x} cy={horizon + 86} rx={22} ry={6} className="fill-background" opacity={0.6} />
                    <rect x={x - 9} y={horizon + 30} width={18} height={44} />
                    <circle cx={x} cy={horizon + 22} r={10} className="fill-foreground-soft" />
                    <rect x={x - 16} y={horizon + 34} width={7} height={30} />
                    <rect x={x + 9} y={horizon + 34} width={7} height={30} />
                </g>
            )}

            {/* detection box */}
            <rect
                x={x - 34}
                y={horizon + 2}
                width={68}
                height={96}
                fill="none"
                strokeWidth={2}
                strokeDasharray="6 4"
                className="stroke-warning"
            />

            <g className="fill-foreground font-mono text-[15px] tracking-[0.08em]">
                <text x={22} y={34}>
                    {incident.cameraId} · {incident.zone.toUpperCase()}
                </text>
                <text x={WIDTH - 22} y={34} textAnchor="end">
                    {formatDate(incident.at)} {formatTimeSeconds(incident.at)}
                </text>
                <circle cx={WIDTH - 92} cy={HEIGHT - 27} r={5} className="fill-destructive" />
                <text x={WIDTH - 22} y={HEIGHT - 22} textAnchor="end">
                    STILL
                </text>
            </g>
        </svg>
    );
}
