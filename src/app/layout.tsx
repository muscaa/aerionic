import "@/styles/main.css";
import type { Metadata } from "next";
import {
    Inter,
    IBM_Plex_Mono,
    Saira,
} from "next/font/google";
import { cn } from "@shared/shadcn/utils";
import { SITE } from "@shared/seo";
import { ClientLayout } from "@/components/providers";

const inter = Inter({
    subsets: ["latin"],
    variable: "--font-inter",
});
const ibmPlexMono = IBM_Plex_Mono({
    subsets: ["latin"],
    weight: ["400", "500"],
    variable: "--font-ibm-plex-mono",
});
const saira = Saira({
    subsets: ["latin"],
    variable: "--font-saira",
});

export const metadata: Metadata = {
    // Everything relative (canonicals, OG images) resolves against this.
    metadataBase: new URL(SITE.url),
    title: {
        default: `${SITE.name} — ${SITE.tagline}`,
        template: `%s | ${SITE.name}`,
    },
    description: SITE.description,
    applicationName: SITE.name,
    authors: [{ name: SITE.name }],
    creator: SITE.name,
    publisher: SITE.name,
    alternates: { canonical: "/" },
    category: "Security",
    openGraph: {
        type: "website",
        siteName: SITE.name,
        locale: SITE.locale,
        url: "/",
        title: `${SITE.name} — ${SITE.tagline}`,
        description: SITE.description,
        images: [SITE.ogImage],
    },
    twitter: {
        card: "summary_large_image",
        title: `${SITE.name} — ${SITE.tagline}`,
        description: SITE.description,
        images: [SITE.ogImage.url],
    },
    robots: {
        index: true,
        follow: true,
        googleBot: {
            index: true,
            follow: true,
            "max-image-preview": "large",
            "max-snippet": -1,
            "max-video-preview": -1,
        },
    },
    formatDetection: { telephone: false },
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        // next-themes sets the theme class before hydration
        <html lang="en-GB" suppressHydrationWarning>
            <body
                className={cn(`${inter.variable} ${ibmPlexMono.variable} ${saira.variable} antialiased flex flex-col w-screen h-screen overflow-hidden`)}
            >
                <ClientLayout>
                    {children}
                </ClientLayout>
            </body>
        </html>
    );
}
