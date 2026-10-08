import type { MetadataRoute } from "next";

import { SITE } from "@shared/seo";

export default function robots(): MetadataRoute.Robots {
    return {
        rules: {
            userAgent: "*",
            allow: "/",
            // route handlers have nothing worth crawling; /command is the owner portal
            disallow: ["/api/", "/command"],
        },
        sitemap: new URL("/sitemap.xml", SITE.url).toString(),
    };
}
