import type { Metadata } from "next";

import { pageMetadata } from "@shared/seo";
import { LoginForm } from "@/components/sections/auth";

export const metadata: Metadata = pageMetadata({
    title: "Sign in",
    description: "Sign in to the Aerionic owner portal.",
    path: "/login",
});

export default function Page() {
    return <LoginForm />;
}
