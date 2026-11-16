import type { Metadata } from "next";

import { pageMetadata } from "@shared/seo";
import { ResetPasswordForm } from "@/components/sections/auth";

export const metadata: Metadata = pageMetadata({
    title: "Choose a password",
    description: "Choose a password for the Aerionic owner portal.",
    path: "/reset-password",
});

/** Better Auth's emailed link lands here with `?token=`, or `?error=INVALID_TOKEN` once it has expired. */
export default async function Page({ searchParams }: PageProps<"/reset-password">) {
    const { token, error } = await searchParams;
    return <ResetPasswordForm token={!error && typeof token === "string" ? token : undefined} />;
}
