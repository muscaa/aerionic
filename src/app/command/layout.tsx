import type { Metadata } from "next";

import { getOwner, getSelectedProperty, getSidebarOpen } from "@server/command";
import { CommandSidebarLayout, type LayoutProps } from "@/components/layouts";
import { pageMetadata } from "@shared/seo";

export const metadata: Metadata = {
    ...pageMetadata({
        title: "Property overview",
        description:
            "How your site is protected, every incident we have handled for you, and the cameras watching it.",
        path: "/command",
    }),
    // owner-only pages; nothing here belongs in a search index
    robots: { index: false, follow: false },
};

export default async function Layout({ children }: LayoutProps) {
    const owner = await getOwner();
    const property = await getSelectedProperty(owner);
    const sidebarOpen = await getSidebarOpen();

    return (
        <CommandSidebarLayout owner={owner} activePropertyId={property.id} sidebarOpen={sidebarOpen}>
            {children}
        </CommandSidebarLayout>
    );
}
