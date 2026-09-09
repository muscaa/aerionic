import type { Metadata } from "next";

/**
 * Single source of truth for anything that ends up in a `<head>`.
 *
 * `NEXT_PUBLIC_URL` drives `metadataBase`, so canonical URLs and Open Graph
 * images follow whichever host the app is deployed to. It must point at the
 * production domain before launch — canonicals pointing at a staging host tell
 * search engines the wrong page is authoritative.
 */
export const SITE = {
    name: "Aerionic",
    tagline: "Drone-powered site security",
    url: process.env.NEXT_PUBLIC_URL ?? "http://localhost:3000",
    description:
        "Aerionic connects your existing cameras, sensors and alarms to autonomous drones and response teams — so every alarm is verified in seconds and answered in minutes.",
    locale: "en_GB",
    /** 1800×1012 still from the hero; wide enough for every social card. */
    ogImage: {
        url: "/shots/hero.webp",
        width: 1800,
        height: 1012,
        alt: "A drone holding over an industrial site at night",
    },
} as const;

export interface PageMetadataOptions {
    /** Slotted into the root layout's `%s | Aerionic` template. */
    title: string;
    description: string;
    /** Route path, used for the canonical URL — e.g. `/solutions`. */
    path: string;
    /** Overrides the template entirely; used by the home page. */
    absoluteTitle?: string;
}

/** Builds the per-page metadata every route layout needs. */
export function pageMetadata({
    title,
    description,
    path,
    absoluteTitle,
}: PageMetadataOptions): Metadata {
    return {
        title: absoluteTitle ? { absolute: absoluteTitle } : title,
        description,
        alternates: { canonical: path },
        openGraph: {
            title: absoluteTitle ?? `${title} | ${SITE.name}`,
            description,
            url: path,
            siteName: SITE.name,
            locale: SITE.locale,
            type: "website",
            images: [SITE.ogImage],
        },
        twitter: {
            card: "summary_large_image",
            title: absoluteTitle ?? `${title} | ${SITE.name}`,
            description,
            images: [SITE.ogImage.url],
        },
    };
}
