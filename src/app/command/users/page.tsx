import type { Metadata } from "next";
import { headers } from "next/headers";

import { auth } from "@server/auth";
import { getSession } from "@server/auth/session";
import { getViewerFor } from "@server/command";
import { primaryRole } from "@shared/auth";
import { pageMetadata } from "@shared/seo";
import type { AdminUser } from "@type/users";
import { UserBrowser } from "@/components/sections/command/users";

export const metadata: Metadata = pageMetadata({
    title: "Users",
    description: "Everyone with an account: their roles, and adding or removing them.",
    path: "/command/users",
});

export default async function Page() {
    await getViewerFor({ user: ["list"] });
    const session = await getSession();

    // the admin plugin checks the caller's permission again
    const { users } = await auth.api.listUsers({
        query: { sortBy: "createdAt", sortDirection: "desc", limit: 1000 },
        headers: await headers(),
    });

    const rows: AdminUser[] = users.map((user) => ({
        id: user.id,
        name: user.name,
        email: user.email,
        role: primaryRole(user.role),
        banned: !!user.banned,
        emailVerified: user.emailVerified,
        createdAt: new Date(user.createdAt).getTime(),
    }));

    return <UserBrowser users={rows} selfId={session?.user.id ?? ""} />;
}
