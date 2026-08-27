/**
 * Stand-ins for the original page's `<canvas>` scenes, redrawn as static SVG in
 * the same line language as the industry illustrations. Each follows the
 * description the source gave its canvas in `aria-label`.
 */

const LINE = "rgba(125,165,225,.42)";
const LINE_SOFT = "rgba(125,165,225,.24)";
const LINE_FAINT = "rgba(125,165,225,.12)";
const FILL = "rgba(125,165,225,.055)";
const INSET = "rgba(7,14,26,.55)";
const ACCENT = "#6BA6FF";
const HIGHLIGHT = "#DCE9FF";
const THERMAL = "#FFA94D";
const MONO = "IBM Plex Mono, monospace";

const svgProps = {
    className: "absolute inset-0 size-full",
    viewBox: "0 0 320 200",
    fill: "none",
    xmlns: "http://www.w3.org/2000/svg",
    "aria-hidden": true,
    strokeLinecap: "round",
    strokeLinejoin: "round",
} as const;

const label = {
    fontFamily: MONO,
    fontSize: 5.5,
    letterSpacing: 0.9,
} as const;

/* ------------------------------------------------------------------ */
/* Tier 01 — feeds converging on one screen, written to evidence       */
/* ------------------------------------------------------------------ */

const SOURCES = [
    { y: 56, name: "CCTV", t: 0.42 },
    { y: 82, name: "ALARM", t: 0.62 },
    { y: 108, name: "ACCESS", t: 0.5 },
    { y: 134, name: "SENSOR", t: 0.34 },
];

/**
 * A feed runs `M56 cy C86 cy 92 100 129 100`. Evaluating the same curve here
 * keeps each packet dot on its wire instead of near it.
 */
function feedPoint(cy: number, t: number) {
    const p: readonly (readonly [number, number])[] = [
        [56, cy],
        [86, cy],
        [92, 100],
        [129, 100],
    ];
    const m = 1 - t;
    const at = (i: 0 | 1) =>
        m ** 3 * p[0][i] +
        3 * m ** 2 * t * p[1][i] +
        3 * m * t ** 2 * p[2][i] +
        t ** 3 * p[3][i];
    return { cx: at(0), cy: at(1) };
}

export function CommandFlow() {
    return (
        <svg {...svgProps}>
            <text x="40" y="44" fill="rgba(148,168,196,.75)" {...label}>
                SOURCES
            </text>

            {SOURCES.map(({ y, name, t }) => (
                <g key={name}>
                    <rect
                        x="40"
                        y={y}
                        width="14"
                        height="14"
                        rx="3"
                        fill={FILL}
                        stroke={LINE}
                        strokeWidth="1"
                    />
                    <circle cx="47" cy={y + 7} r="2" fill={ACCENT} fillOpacity=".8" />
                    <text x="40" y={y + 24} fill="rgba(148,168,196,.6)" {...label}>
                        {name}
                    </text>
                    <path
                        d={`M56 ${y + 7}C86 ${y + 7} 92 100 129 100`}
                        stroke={ACCENT}
                        strokeOpacity=".3"
                        strokeWidth="1"
                    />
                    <circle
                        {...feedPoint(y + 7, t)}
                        r="1.8"
                        fill={HIGHLIGHT}
                        fillOpacity=".85"
                    />
                </g>
            ))}

            {/* command screen */}
            <text x="130" y="46" fill="rgba(107,166,255,.85)" {...label}>
                COMMAND
            </text>
            <rect
                x="130"
                y="52"
                width="96"
                height="64"
                fill={INSET}
                stroke={ACCENT}
                strokeOpacity=".55"
                strokeWidth="1.1"
            />
            {[0, 1, 2].map((col) =>
                [0, 1].map((row) => {
                    const isActive = col === 1 && row === 1;
                    const x = 136 + col * 29;
                    const y = 58 + row * 21;
                    return (
                        <rect
                            key={`${col}-${row}`}
                            x={x}
                            y={y}
                            width="26"
                            height="18"
                            rx="1.5"
                            fill={isActive ? "rgba(47,125,246,.55)" : FILL}
                            stroke={isActive ? ACCENT : LINE_SOFT}
                            strokeWidth="1"
                        />
                    );
                })
            )}
            <circle cx="178" cy="88" r="4.5" stroke={HIGHLIGHT} strokeWidth="1.1" />
            <path d="M178 82v-2M178 96v-2" stroke={HIGHLIGHT} strokeWidth="1.1" />

            {/* waveform */}
            <path
                d="M136 106c6-6 10 6 16 0s10-8 16 0 10 6 16 0 10-6 16 0 8 4 12 0"
                stroke={ACCENT}
                strokeOpacity=".5"
                strokeWidth="1.1"
            />

            {/* write path down to the store */}
            <path
                d="M178 116v10"
                stroke={ACCENT}
                strokeOpacity=".45"
                strokeWidth="1"
                strokeDasharray="3 3"
            />
            <path d="M174 124l4 5 4-5Z" fill={ACCENT} fillOpacity=".6" stroke="none" />

            {/* evidence store */}
            <text x="146" y="140" fill="rgba(148,168,196,.7)" {...label}>
                EVIDENCE STORE
            </text>
            <rect
                x="146"
                y="146"
                width="76"
                height="26"
                rx="1.5"
                fill={FILL}
                stroke={LINE}
                strokeWidth="1"
            />
            <rect x="152" y="151" width="58" height="4" rx="2" fill={ACCENT} fillOpacity=".75" />
            <rect x="152" y="158" width="64" height="4" rx="2" fill={ACCENT} fillOpacity=".3" />
            <rect x="152" y="165" width="44" height="4" rx="2" fill={ACCENT} fillOpacity=".3" />
        </svg>
    );
}

/* ------------------------------------------------------------------ */
/* Tier 02 — an aircraft holding over a person, in the selected mode   */
/* ------------------------------------------------------------------ */

/** Reticle around the contact: bottom edge flush with GROUND_Y. */
const GROUND_Y = 148;
const BOX = { x1: 174, x2: 206, y1: 110, y2: GROUND_Y };

export function AerialHold({ tone = "primary" }: { tone?: "primary" | "warning" }) {
    const warm = tone === "warning";
    const beam = warm ? THERMAL : ACCENT;
    const readout = warm ? "THERMAL · 31.4 °C" : "LIT · 4200 lm";
    const gid = warm ? "beam-thermal" : "beam-optical";

    return (
        <svg {...svgProps}>
            <defs>
                <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={beam} stopOpacity=".30" />
                    <stop offset="100%" stopColor={beam} stopOpacity=".04" />
                </linearGradient>
                <radialGradient id={`${gid}-pool`}>
                    <stop offset="0%" stopColor={beam} stopOpacity=".55" />
                    <stop offset="100%" stopColor={beam} stopOpacity="0" />
                </radialGradient>
            </defs>

            <text x="40" y="44" fill={warm ? "rgba(255,169,77,.85)" : "rgba(107,166,255,.85)"} {...label}>
                {warm ? "THERMAL · VISION" : "OPTICAL · SPOTLIGHT"}
            </text>
            <path d="M40 50h56" stroke={beam} strokeOpacity=".45" strokeWidth="1" />

            {/* spotlight cone */}
            <path d="M124 82L166 148L214 148Z" fill={`url(#${gid})`} />

            {/* aircraft */}
            <g stroke={beam} strokeWidth="1.2">
                <path d="M112 72h24" />
                <path d="M116 72l4 6M132 72l-4 6" />
                <ellipse cx="112" cy="70" rx="7" ry="2" fill={INSET} />
                <ellipse cx="136" cy="70" rx="7" ry="2" fill={INSET} />
            </g>
            <rect x="118" y="76" width="12" height="7" rx="2" fill={HIGHLIGHT} />

            {/* ground */}
            <path d="M40 148h240" stroke="rgba(125,165,225,.35)" strokeWidth="1.1" />
            {Array.from({ length: 14 }, (_, i) => 46 + i * 17).map((x) => (
                <path
                    key={x}
                    d={`M${x} 154l6-6`}
                    stroke={LINE_FAINT}
                    strokeWidth="1"
                />
            ))}

            {/* lit pool + contact */}
            <ellipse cx="190" cy="148" rx="22" ry="6" fill={`url(#${gid}-pool)`} />
            <circle cx="190" cy="120" r="4.5" fill={beam} />
            <path
                d="M190 125v14M183 130h14M185 148l5-9 5 9"
                stroke={beam}
                strokeWidth="1.6"
            />

            {/* targeting reticle — bottom edge sits on the ground line */}
            {[
                `M${BOX.x1} ${BOX.y1 + 7}v-7h7`,
                `M${BOX.x2} ${BOX.y1 + 7}v-7h-7`,
                `M${BOX.x1} ${BOX.y2 - 7}v7h7`,
                `M${BOX.x2} ${BOX.y2 - 7}v7h-7`,
            ].map((d) => (
                <path key={d} d={d} stroke={beam} strokeOpacity=".8" strokeWidth="1.2" />
            ))}

            <path d="M212 118h10" stroke={beam} strokeOpacity=".5" strokeWidth="1" />
            <text x="226" y="120" fill={warm ? "rgba(255,169,77,.95)" : HIGHLIGHT} {...label} fontSize="6.5">
                {readout}
            </text>
            <text x="226" y="129" fill="rgba(148,168,196,.7)" {...label}>
                1 PERSON
            </text>
        </svg>
    );
}

/* ------------------------------------------------------------------ */
/* Tier 03 — four units held around a confirmed threat                 */
/* ------------------------------------------------------------------ */

const UNITS = [
    { x: 56, y: 58, name: "K9", up: true },
    { x: 264, y: 58, name: "GUARD", up: true },
    { x: 56, y: 148, name: "MOBILE", up: false },
    { x: 264, y: 148, name: "ARC", up: false },
];

export function CoordinatedResponse() {
    return (
        <svg {...svgProps}>
            <defs>
                <radialGradient id="threat-core">
                    <stop offset="0%" stopColor="#FFE0B5" stopOpacity="1" />
                    <stop offset="40%" stopColor={THERMAL} stopOpacity=".8" />
                    <stop offset="100%" stopColor="#FF7A28" stopOpacity="0" />
                </radialGradient>
            </defs>

            {/* survey grid */}
            {[36, 68, 100, 132, 164].map((y) => (
                <path key={`h${y}`} d={`M28 ${y}h264`} stroke={LINE_FAINT} strokeWidth="1" />
            ))}
            {[64, 96, 128, 160, 192, 224, 256].map((x) => (
                <path key={`v${x}`} d={`M${x} 30v140`} stroke={LINE_FAINT} strokeWidth="1" />
            ))}

            {UNITS.map(({ x, y, name, up }) => {
                // Run the tasking line from the unit's edge to the reticle's edge,
                // then sit the arrowhead on it rather than guessing at coordinates.
                const dx = 160 - x;
                const dy = 100 - y;
                const len = Math.hypot(dx, dy);
                const ux = dx / len;
                const uy = dy / len;
                const [x1, y1] = [x + ux * 14, y + uy * 14];
                const [x2, y2] = [160 - ux * 32, 100 - uy * 32];
                const [ax, ay] = [x1 + (x2 - x1) * 0.58, y1 + (y2 - y1) * 0.58];
                const angle = (Math.atan2(uy, ux) * 180) / Math.PI;

                return (
                    <g key={name}>
                        <path
                            d={`M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}`}
                            stroke={ACCENT}
                            strokeOpacity=".38"
                            strokeWidth="1"
                            strokeDasharray="4 5"
                        />
                        <path
                            d="M-3.5 -3.5L1 0L-3.5 3.5"
                            transform={`translate(${ax.toFixed(1)} ${ay.toFixed(1)}) rotate(${angle.toFixed(1)})`}
                            stroke={ACCENT}
                            strokeOpacity=".75"
                            strokeWidth="1.3"
                        />
                        <circle
                            cx={x}
                            cy={y}
                            r="10"
                            fill={INSET}
                            stroke={ACCENT}
                            strokeOpacity=".7"
                            strokeWidth="1.2"
                        />
                        <path
                            d={
                                up
                                    ? `M${x - 4} ${y + 3}l4-6 4 6Z`
                                    : `M${x - 4} ${y - 3}l4 6 4-6Z`
                            }
                            fill={ACCENT}
                            fillOpacity=".85"
                            stroke="none"
                        />
                        <text
                            x={x}
                            y={y + (up ? 22 : 24)}
                            textAnchor="middle"
                            fill="rgba(148,168,196,.75)"
                            {...label}
                        >
                            {name}
                        </text>
                    </g>
                );
            })}

            {/* confirmed threat */}
            <circle cx="160" cy="100" r="26" stroke={THERMAL} strokeOpacity=".28" strokeWidth="1.1" />
            <circle cx="160" cy="100" r="17" stroke={THERMAL} strokeOpacity=".55" strokeWidth="1.2" />
            <circle cx="160" cy="100" r="13" fill="url(#threat-core)" />

            {[
                "M134 82v-8h8",
                "M186 82v-8h-8",
                "M134 118v8h8",
                "M186 118v8h-8",
            ].map((d) => (
                <path key={d} d={d} stroke={THERMAL} strokeOpacity=".8" strokeWidth="1.3" />
            ))}

            <text
                x="160"
                y="142"
                textAnchor="middle"
                fill="rgba(255,169,77,.95)"
                {...label}
                fontSize="6.5"
            >
                CONFIRMED THREAT
            </text>
        </svg>
    );
}
