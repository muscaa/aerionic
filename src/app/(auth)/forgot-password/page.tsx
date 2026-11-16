import type { Metadata } from "next";

import { pageMetadata } from "@shared/seo";
import { ForgotPasswordForm } from "@/components/sections/auth";

export const metadata: Metadata = pageMetadata({
    title: "Forgot password",
    description: "Get a link to choose a new password for the Aerionic owner portal.",
    path: "/forgot-password",
});

export default function Page() {
    return <ForgotPasswordForm />;
}
