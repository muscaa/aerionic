import type { Metadata } from "next";

import { DefaultNavbarLayout } from "@/components/layouts";
import { pageMetadata } from "@shared/seo";

export const metadata: Metadata = pageMetadata({
    title: "Drone security by industry",
    description:
        "Aerial security for logistics parks, vehicle compounds, plant and equipment depots, industrial sites, construction and private estates — long perimeters a patrol can't cover.",
    path: "/industries",
});

export default DefaultNavbarLayout;
