import type { Metadata } from "next";
import { LogOutIcon } from "lucide-react";

import { signOut } from "@/actions/command";
import { getIncidents, getOwner } from "@server/command";
import { pageMetadata } from "@shared/seo";
import { Main } from "@/components/main";
import { Section } from "@/components/section";
import { Button } from "@/components/ui/button";
import {
    AccountDetails,
    NotificationSettings,
    OwnerProperties,
} from "@/components/sections/command";

export const metadata: Metadata = pageMetadata({
    title: "Account",
    description: "Your details, notification preferences and properties.",
    path: "/command/account",
});

export default async function Page() {
    const owner = await getOwner();
    const incidentCounts = Object.fromEntries(
        await Promise.all(
            owner.properties.map(async (p) => [p.id, (await getIncidents(p)).length] as const)
        )
    );

    return (
        <Main>
            <Section
                spacing="half"
                className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,21.25rem)]"
            >
                <div className="grid min-w-0 gap-5">
                    <AccountDetails owner={owner} />
                    <NotificationSettings preferences={owner.notifications} />
                </div>
                <div className="grid gap-5">
                    <OwnerProperties properties={owner.properties} incidentCounts={incidentCounts} />
                    <form action={signOut}>
                        <Button type="submit" variant="outline" className="w-full">
                            <LogOutIcon data-icon="inline-start" />
                            Sign out
                        </Button>
                    </form>
                </div>
            </Section>
        </Main>
    );
}
