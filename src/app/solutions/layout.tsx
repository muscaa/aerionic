import type { Metadata } from "next";

import { DefaultNavbarLayout } from "@/components/layouts";
import { pageMetadata } from "@shared/seo";

export const metadata: Metadata = pageMetadata({
    title: "Drone security solutions",
    description:
        "Three tiers on one platform: Command software that puts every alarm on one screen, a drone that flies the alarm point and verifies it, and coordinated guard and K9 response.",
    path: "/solutions",
});

export default DefaultNavbarLayout;
