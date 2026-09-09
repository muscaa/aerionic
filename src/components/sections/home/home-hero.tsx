import Image from "next/image";
import { ArrowRightIcon } from "lucide-react";

import { cn } from "@shared/shadcn/utils";
import { Link } from "@/components/link";
import { TextH1, TextP, TextSpan } from "@/components/typography";
import { Button } from "@/components/ui/button";

/**
 * Translucent layers over the photograph. Kept as data so the markup below stays
 * readable. The source's 82px survey mesh is deliberately left out.
 */
const BACKDROP_LAYERS = [
    // scrim — darkens left and bottom so the copy always has contrast
    "bg-[linear-gradient(90deg,rgba(5,10,18,.90)_0%,rgba(5,10,18,.72)_34%,rgba(5,10,18,.18)_68%,rgba(5,10,18,.46)_100%),linear-gradient(180deg,rgba(5,10,18,.80)_0%,rgba(5,10,18,.06)_32%,rgba(5,10,18,.34)_76%,rgba(5,10,18,.96)_100%)]",
    // glow — two blue pools, screened so they lift rather than tint
    "mix-blend-screen bg-[radial-gradient(780px_500px_at_74%_26%,rgba(47,125,246,.20),transparent_66%),radial-gradient(520px_380px_at_6%_84%,rgba(47,125,246,.12),transparent_70%)]",
    // scan — faint CRT banding
    // "opacity-35 bg-[repeating-linear-gradient(180deg,rgba(200,225,255,.03)_0_1px,transparent_1px_5px)]",
    // edge — feathers the top into the navbar
    "shadow-[inset_0_96px_96px_-96px_rgba(5,10,18,.92)]",
];

const FRAME_CORNERS = [
    "top-0 left-0 border-r-0 border-b-0",
    "top-0 right-0 border-l-0 border-b-0",
    "bottom-0 left-0 border-r-0 border-t-0",
    "bottom-0 right-0 border-l-0 border-t-0",
];

export function HomeHero() {
    return (
        <section className="relative isolate flex min-h-[min(900px,max(580px,80vh))] items-end overflow-hidden border-b border-border pt-24 pb-20 lg:pt-32 lg:pb-28">
            <div
                aria-hidden="true"
                className="absolute inset-0 -z-10 bg-[linear-gradient(155deg,#0B1729_0%,#060C17_52%,#091324_100%)]"
            >
                <Image
                    src="/shots/hero.webp"
                    alt=""
                    fill
                    priority
                    sizes="100vw"
                    className="object-cover object-[62%_58%] opacity-80 [filter:saturate(.85)_contrast(1.06)_brightness(.9)]"
                />
                {BACKDROP_LAYERS.map((layer) => (
                    <span key={layer} className={`absolute inset-0 ${layer}`} />
                ))}

                {/* survey frame inset from the viewport edge */}
                <span className="absolute inset-[18px]">
                    {FRAME_CORNERS.map((corner) => (
                        <span
                            key={corner}
                            className={cn(
                                "absolute size-6.5 border border-[rgba(125,165,225,.28)]",
                                corner
                            )}
                        />
                    ))}
                </span>
            </div>

            <div className="mx-auto w-full max-w-wrap px-6 lg:px-11">
                <div className="grid max-w-[64ch] gap-5 [text-shadow:0_2px_22px_rgba(5,10,18,.75)]">
                    <TextH1
                        size="display"
                        className="[text-shadow:0_24px_60px_rgba(0,0,0,.8),0_2px_26px_rgba(0,0,0,.5)]"
                    >
                        {["Detect.", "Verify.", "Respond."].map((line, index) => (
                            <span key={line} className="block overflow-hidden">
                                <span
                                    className="animate-in slide-in-from-bottom-full fill-mode-both block duration-1000"
                                    style={{ animationDelay: `${100 + index * 120}ms` }}
                                >
                                    {index === 2 ? (
                                        <TextSpan variant="color1">{line}</TextSpan>
                                    ) : (
                                        line
                                    )}
                                </span>
                            </span>
                        ))}
                    </TextH1>

                    <TextP
                        font="mono1"
                        className="animate-in fade-in slide-in-from-bottom-3 fill-mode-both text-base font-medium tracking-[0.26em] text-foreground delay-500 duration-700"
                    >
                        Drone-powered site security
                    </TextP>

                    <TextP
                        variant="foreground-soft"
                        size="lead"
                        className="animate-in fade-in slide-in-from-bottom-3 fill-mode-both max-w-none delay-700 duration-700"
                    >
                        Most sites already have security systems designed to detect an
                        intrusion. The challenge is what happens next. Aerionic connects
                        your existing site security to rapid aerial verification, active
                        deterrence and coordinated response — so your team understands
                        what is happening sooner, responds faster, and makes better
                        decisions when it matters.
                    </TextP>

                    <div className="animate-in fade-in slide-in-from-bottom-3 fill-mode-both flex flex-wrap gap-3.5 delay-1000 duration-700">
                        <Button render={<Link to="/contact" />}>
                            Discuss your site
                            <ArrowRightIcon data-icon="inline-end" />
                        </Button>
                        <Button variant="outline" render={<Link to="/solutions" />}>
                            See how it works
                            <ArrowRightIcon data-icon="inline-end" />
                        </Button>
                    </div>
                </div>
            </div>
        </section>
    );
}
