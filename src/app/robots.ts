import type { MetadataRoute } from "next";

import { SITE } from "@shared/seo";

export default function robots(): MetadataRoute.Robots {
    return {
        rules: {
            userAgent: "*",
            allow: "/",
            // route handlers have nothing worth crawling
            disallow: "/api/",
        },
        sitemap: new URL("/sitemap.xml", SITE.url).toString(),
    };
}
