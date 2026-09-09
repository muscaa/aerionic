import type { MetadataRoute } from "next";

import { SITE } from "@shared/seo";

/** Keep in step with the route folders under `src/app`. */
const ROUTES = [
    { path: "/", priority: 1 },
    { path: "/solutions", priority: 0.9 },
    { path: "/industries", priority: 0.9 },
    { path: "/partners", priority: 0.8 },
    { path: "/contact", priority: 0.7 },
    { path: "/discovery", priority: 0.6 },
] as const;

export default function sitemap(): MetadataRoute.Sitemap {
    const lastModified = new Date();

    return ROUTES.map(({ path, priority }) => ({
        url: new URL(path, SITE.url).toString(),
        lastModified,
        changeFrequency: "weekly",
        priority,
    }));
}
