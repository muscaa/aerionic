import type { Metadata } from "next";

import { AuthLayout } from "@/components/layouts";

export const metadata: Metadata = {
    // nothing behind these forms belongs in a search index
    robots: { index: false, follow: true },
};

export default AuthLayout;
