import type { Metadata } from "next";

import { DefaultNavbarLayout } from "@/components/layouts";
import { pageMetadata } from "@shared/seo";

export const metadata: Metadata = pageMetadata({
    title: "Partner with us",
    description:
        "We're selecting partners across airframes and docks, remote flight operations, sensors and payloads, monitoring and triage, and K9 and mobile response teams.",
    path: "/partners",
});

export default DefaultNavbarLayout;
