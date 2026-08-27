import {
    PuzzleIcon,
    RouteIcon,
    ShieldCheckIcon,
    TrendingUpIcon,
    UsersIcon,
} from "lucide-react";

import { Section } from "@/components/section";
import { Chain, SectionHeading, type ChainItem } from "@/components/sections/shared";

const REASONS: readonly ChainItem[] = [
    {
        icon: PuzzleIcon,
        title: "Integration-led platform",
        detail:
            "Open architecture and documented APIs, so your technology adds value from day one.",
    },
    {
        icon: ShieldCheckIcon,
        title: "A deterrence proposition",
        detail:
            "Detect, verify, deter, respond. An active aerial presence changes the risk calculation on a site.",
    },
    {
        icon: TrendingUpIcon,
        title: "A growing market",
        detail:
            "Aerial threats and site losses are rising, and demand for active response is following.",
    },
    {
        icon: UsersIcon,
        title: "Clear partner roles",
        detail:
            "Defined categories, aligned objectives and shared outcomes, built for long-term collaboration.",
    },
    {
        icon: RouteIcon,
        title: "Straightforward onboarding",
        detail:
            "A short technical and commercial review, then a scoped pilot on a live customer site.",
    },
];

export function PartnersWhy() {
    return (
        <Section spacing="half" className="grid gap-11">
            <SectionHeading plain eyebrow="Why build with us" />
            <Chain items={REASONS} />
        </Section>
    );
}
