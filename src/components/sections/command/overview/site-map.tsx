import { cn } from "@shared/shadcn/utils";
import { seeded } from "@shared/random";
import type { Property } from "@type/command";

const WIDTH = 900;
const HEIGHT = 520;
const FENCE_POINTS = 9;

export interface SiteMapProps {
    property: Property;
    className?: string;
}

/**
 * A stylised plan of the property — fence line, buildings, camera positions and
 * the nearest road — drawn from the property's seed so it never changes between
 * visits. A placeholder until real site plans are uploaded.
 */
export function SiteMap({ property, className }: SiteMapProps) {
    const random = seeded(property.seed);
    const cx = WIDTH / 2;
    const cy = HEIGHT / 2;
    const rx = WIDTH * 0.3;
    const ry = HEIGHT * 0.3;

    const fence = Array.from({ length: FENCE_POINTS }, (_, i) => {
        const angle = (i / FENCE_POINTS) * Math.PI * 2;
        const k = 0.82 + random() * 0.3;
        return [cx + Math.cos(angle) * rx * k, cy + Math.sin(angle) * ry * k] as const;
    });

    const buildings = Array.from({ length: 5 }, () => ({
        x: cx - rx * 0.55 + random() * rx * 0.9,
        y: cy - ry * 0.5 + random() * ry * 0.8,
        width: 40 + random() * 70,
        height: 26 + random() * 40,
    }));

    // scattered trees, kept clear of the fenced area
    const trees = Array.from({ length: 46 }, () => ({
        x: random() * WIDTH,
        y: random() * HEIGHT,
        r: 5 + random() * 8,
    })).filter(
        ({ x, y }) => !(Math.abs(x - cx) < rx * 1.15 && Math.abs(y - cy) < ry * 1.15)
    );

    const cameras = property.cameras.map((camera, i) => ({
        id: camera.id,
        at: fence[Math.floor((i / property.cameras.length) * FENCE_POINTS)],
    }));

    const roadY = HEIGHT * 0.86;
    const roadTilt = ((property.seed % 40) - 20) * 0.3;

    return (
        <svg
            viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
            preserveAspectRatio="xMidYMid slice"
            aria-hidden="true"
            className={cn("block size-full", className)}
        >
            <g className="stroke-border">
                {Array.from({ length: 14 }, (_, i) => (
                    <line key={`h${i}`} x1={0} y1={(i * HEIGHT) / 13} x2={WIDTH} y2={(i * HEIGHT) / 13} />
                ))}
                {Array.from({ length: 22 }, (_, i) => (
                    <line key={`v${i}`} x1={(i * WIDTH) / 21} y1={0} x2={(i * WIDTH) / 21} y2={HEIGHT} />
                ))}
            </g>

            <g className="fill-success/12">
                {trees.map(({ x, y, r }, i) => (
                    <circle key={i} cx={x} cy={y} r={r} />
                ))}
            </g>

            <g transform={`rotate(${roadTilt} ${cx} ${cy})`}>
                <rect x={-40} y={roadY} width={WIDTH + 80} height={26} className="fill-muted" />
                <line
                    x1={-40}
                    y1={roadY + 13}
                    x2={WIDTH + 40}
                    y2={roadY + 13}
                    strokeWidth={2}
                    strokeDasharray="14 10"
                    className="stroke-input-hover"
                />
            </g>
            {/* access track from the fence down to the road */}
            <rect x={cx - 3} y={cy + ry} width={6} height={HEIGHT * 0.1} className="fill-muted" />

            <polygon
                points={fence.map(([x, y]) => `${x},${y}`).join(" ")}
                strokeWidth={2.5}
                strokeDasharray="9 6"
                className="fill-primary/12 stroke-color1-hi"
            />

            <g strokeWidth={1.5} className="fill-secondary stroke-color1-line">
                {buildings.map((b, i) => (
                    <rect key={i} x={b.x} y={b.y} width={b.width} height={b.height} />
                ))}
            </g>

            {cameras.map(({ id, at: [x, y] }) => (
                <g key={id}>
                    <circle cx={x} cy={y} r={16} className="fill-primary/22" />
                    <circle cx={x} cy={y} r={6.5} strokeWidth={2} className="fill-color1-hi stroke-foreground" />
                </g>
            ))}

            <text
                x={WIDTH - 18}
                y={roadY + 18}
                textAnchor="end"
                className="fill-muted-foreground-soft font-mono text-[13px] tracking-[0.18em]"
            >
                {property.road}
            </text>
        </svg>
    );
}
