import type { Metadata } from "next";

import { DefaultNavbarLayout } from "@/components/layouts";
import { pageMetadata } from "@shared/seo";

export const metadata: Metadata = pageMetadata({
    title: "Discuss your site",
    description:
        "Tell us your site layout, alarm volume and current response times. We'll come back with a recommended tier, dock siting and what a pilot would involve.",
    path: "/contact",
});

export default DefaultNavbarLayout;
