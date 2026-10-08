import type { Metadata } from "next";

import { getOwner, getSelectedProperty } from "@server/command";
import { CommandNavbarLayout, type LayoutProps } from "@/components/layouts";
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

    return (
        <CommandNavbarLayout owner={owner} activePropertyId={property.id}>
            {children}
        </CommandNavbarLayout>
    );
}
