import { cn } from "@shared/shadcn/utils";
import { Link } from "@/components/link";
import { Logo } from "@/components/logo";
import { TextP, TextSpan } from "@/components/typography";
import { Shot, ShotImage } from "@/components/sections/shared";

/** The photographic half of the sign-in and sign-up screens. */
export function AuthHero({ className }: { className?: string }) {
    return (
        <aside className={cn("relative isolate", className)}>
            <Shot
                alt="A drone holding over an industrial site at night"
                className="absolute inset-0 aspect-auto border-0 border-r"
            >
                <ShotImage name="hero" priority />
            </Shot>

            <div className="relative z-30 flex h-full flex-col justify-between gap-12 bg-linear-to-b from-background/80 via-background/50 to-background/90 p-11">
                <Logo render={<Link to="/" aria-label="Aerionic — home" />} />

                <div className="grid max-w-xl gap-6">
                    <TextP size="h2" font="heading1">
                        Your property, always on watch.
                    </TextP>
                    <TextP variant="foreground-soft" size="lead">
                        See how your site is protected, review every incident we have
                        handled for you, and download a report in one click.
                    </TextP>
                </div>

                <TextSpan variant="muted-soft" size="label" font="mono1">
                    © 2026 Aerionic
                </TextSpan>
            </div>
        </aside>
    );
}
