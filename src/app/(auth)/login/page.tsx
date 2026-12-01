import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { getSession } from "@server/auth/session";
import { safeRedirect } from "@shared/auth";
import { pageMetadata } from "@shared/seo";
import { LoginForm } from "@/components/sections/auth";

export const metadata: Metadata = pageMetadata({
    title: "Sign in",
    description: "Sign in to the Aerionic owner portal.",
    path: "/login",
});

export default async function Page({ searchParams }: PageProps<"/login">) {
    const params = await searchParams;
    const next = safeRedirect(params.redirect);

    // signed in already: straight on
    if (await getSession()) redirect(next);

    return <LoginForm redirect={next} status={typeof params.status === "string" ? params.status : undefined} />;
}
