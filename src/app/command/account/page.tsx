import type { Metadata } from "next";
import { LogOutIcon } from "lucide-react";

import { signOut } from "@/actions/command";
import { getIncidents, getViewer } from "@server/command";
import { pageMetadata } from "@shared/seo";
import { Button } from "@/components/ui/button";
import {
    AccountDetails,
    NotificationSettings,
    OwnerProperties,
} from "@/components/sections/command/account";

export const metadata: Metadata = pageMetadata({
    title: "Account",
    description: "Your details, notification preferences and properties.",
    path: "/command/account",
});

function SignOutButton() {
    return (
        <form action={signOut}>
            <Button type="submit" variant="outline" className="w-full">
                <LogOutIcon data-icon="inline-start" />
                Sign out
            </Button>
        </form>
    );
}

export default async function Page() {
    const viewer = await getViewer();

    if (viewer.role === "operator") {
        return (
            <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,21.25rem)]">
                <AccountDetails user={viewer.user} accountType={viewer.user.title} />
                <SignOutButton />
            </div>
        );
    }

    const owner = viewer.user;
    const incidentCounts = Object.fromEntries(
        await Promise.all(
            owner.properties.map(async (p) => [p.id, (await getIncidents(p)).length] as const)
        )
    );

    return (
        <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,21.25rem)]">
            <div className="grid min-w-0 gap-5">
                <AccountDetails user={owner} accountType="Property owner" />
                <NotificationSettings preferences={owner.notifications} />
            </div>
            <div className="grid gap-5">
                <OwnerProperties properties={owner.properties} incidentCounts={incidentCounts} />
                <SignOutButton />
            </div>
        </div>
    );
}
