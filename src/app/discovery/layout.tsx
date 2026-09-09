import type { Metadata } from "next";

import { DefaultNavbarLayout } from "@/components/layouts";
import { pageMetadata } from "@shared/seo";

export const metadata: Metadata = pageMetadata({
    title: "Discuss a partnership",
    description:
        "Book a 45-minute discovery call to work out where your capability fits, which sites it suits, and what a first deployment with Aerionic would realistically look like.",
    path: "/discovery",
});

export default DefaultNavbarLayout;
