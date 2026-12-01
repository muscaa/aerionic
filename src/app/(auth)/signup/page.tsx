import type { Metadata } from "next";

import { pageMetadata } from "@shared/seo";
import { SignupForm } from "@/components/sections/auth";

export const metadata: Metadata = pageMetadata({
    title: "Create account",
    description: "Set up your Aerionic owner portal.",
    path: "/signup",
});

export default function Page() {
    return <SignupForm />;
}
