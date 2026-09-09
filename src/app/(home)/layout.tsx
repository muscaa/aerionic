import type { Metadata } from "next";

import { DefaultNavbarLayout } from "@/components/layouts";
import { pageMetadata } from "@shared/seo";

export const metadata: Metadata = pageMetadata({
    absoluteTitle:
        "Aerionic — Drone-powered site security for large sites",
    title: "Home",
    description:
        "Aerionic connects your existing cameras, sensors and alarms to autonomous drones and response teams — so every alarm is verified in seconds and answered in minutes.",
    path: "/",
});

export default DefaultNavbarLayout;
