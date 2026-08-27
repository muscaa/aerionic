import Image from "next/image";
import { ArrowRightIcon } from "lucide-react";

import { Link } from "@/components/link";
import { TextH1, TextP, TextSpan } from "@/components/typography";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

/**
 * The source stacks five translucent layers over the backdrop. Kept as data so
 * the markup below stays readable.
 */
const BACKDROP_LAYERS = [
    // scrim — darkens left and bottom so the copy always has contrast
    "bg-[linear-gradient(90deg,rgba(5,10,18,.90)_0%,rgba(5,10,18,.72)_34%,rgba(5,10,18,.18)_68%,rgba(5,10,18,.46)_100%),linear-gradient(180deg,rgba(5,10,18,.80)_0%,rgba(5,10,18,.06)_32%,rgba(5,10,18,.34)_76%,rgba(5,10,18,.96)_100%)]",
    // glow — two blue pools, screened so they lift rather than tint
    "mix-blend-screen bg-[radial-gradient(780px_500px_at_74%_26%,rgba(47,125,246,.20),transparent_66%),radial-gradient(520px_380px_at_6%_84%,rgba(47,125,246,.12),transparent_70%)]",
    // mesh — survey grid, masked to a soft pool around the upper right
    "opacity-55 bg-[linear-gradient(rgba(125,165,225,.08)_1px,transparent_1px),linear-gradient(90deg,rgba(125,165,225,.08)_1px,transparent_1px)] bg-[size:82px_82px] bg-center [mask-image:radial-gradient(130%_100%_at_72%_26%,#000_6%,rgba(0,0,0,.35)_42%,transparent_74%)]",
    // scan — faint CRT banding
    "opacity-35 bg-[repeating-linear-gradient(180deg,rgba(200,225,255,.03)_0_1px,transparent_1px_5px)]",
    // edge — feathers the top into the navbar
    "shadow-[inset_0_96px_96px_-96px_rgba(5,10,18,.92)]",
];

export function HomeHero() {
    return (
        <section className="relative isolate flex min-h-[min(900px,max(580px,80vh))] items-end overflow-hidden border-b border-border pt-24 pb-20 lg:pt-32 lg:pb-28">
            <div
                aria-hidden="true"
                className="absolute inset-0 -z-10 bg-[linear-gradient(155deg,#0B1729_0%,#060C17_52%,#091324_100%)]"
            >
                <Image
                    src="/home-cover.webp"
                    alt=""
                    fill
                    priority
                    sizes="100vw"
                    className="scale-105 object-cover object-[62%_58%] opacity-80 [filter:saturate(.85)_contrast(1.06)_brightness(.9)]"
                />
                {BACKDROP_LAYERS.map((layer) => (
                    <span key={layer} className={`absolute inset-0 ${layer}`} />
                ))}
            </div>

            <div className="mx-auto w-full max-w-wrap px-6 lg:px-11">
                <div className="grid max-w-[60ch] gap-6 [text-shadow:0_2px_22px_rgba(5,10,18,.75)]">
                    {/* <Badge className="animate-in fade-in slide-in-from-bottom-3 fill-mode-both w-fit delay-500 duration-700">
                        <span className="size-1.5 shrink-0 rounded-full bg-primary shadow-[0_0_0_4px_rgba(47,125,246,.14)]" />
                        Active aerial security
                    </Badge> */}

                    <TextH1
                        size="display"
                        className="[text-shadow:0_24px_60px_rgba(0,0,0,.8),0_2px_26px_rgba(0,0,0,.5)]"
                    >
                        {["Detect.", "Verify.", "Deter."].map((line, index) => (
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
                        variant="foreground-soft"
                        size="lead"
                        className="animate-in fade-in slide-in-from-bottom-3 fill-mode-both delay-700 duration-700"
                    >
                        Aerionic connects your existing site security to autonomous aircraft
                        and trained response teams. Alarms are confirmed in seconds, not
                        minutes — and someone is always on the way.
                    </TextP>

                    <div className="animate-in fade-in slide-in-from-bottom-3 fill-mode-both flex flex-wrap gap-3.5 delay-1000 duration-700">
                        <Button render={<Link to="/contact" />}>
                            Discuss your site
                            <ArrowRightIcon data-icon="inline-end" />
                        </Button>
                        <Button variant="outline" render={<Link to="/partners" />}>
                            Partner with us
                            <ArrowRightIcon data-icon="inline-end" />
                        </Button>
                    </div>

                    {/* <TextP
                        variant="muted-soft"
                        size="label"
                        font="mono1"
                        className="animate-in fade-in fill-mode-both delay-1000 duration-700"
                    >
                        Deployed on logistics hubs · refineries · vehicle compounds
                    </TextP> */}
                </div>
            </div>
        </section>
    );
}
