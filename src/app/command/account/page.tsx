import type { Metadata } from "next";
import { headers } from "next/headers";

import { auth } from "@server/auth";
import { requireSession } from "@server/auth/session";
import { getIncidents, getViewer } from "@server/command";
import { describeDevice } from "@shared/devices";
import { pageMetadata } from "@shared/seo";
import type { AccountSession } from "@type/account";
import {
    AccountDetails,
    EmailSettings,
    NotificationSettings,
    OwnerProperties,
    PasswordSettings,
    SessionList,
    TwoFactorSettings,
} from "@/components/sections/command/account";

export const metadata: Metadata = pageMetadata({
    title: "Account",
    description: "Your details, password, sign-in and notification settings.",
    path: "/command/account",
});

/** Where the account is signed in, the current session first, then the most recently active. */
async function getSessions(currentId: string): Promise<AccountSession[]> {
    const sessions = await auth.api.listSessions({ headers: await headers() });
    return sessions
        .map((session) => ({
            id: session.id,
            token: session.token,
            current: session.id === currentId,
            device: describeDevice(session.userAgent),
            ipAddress: session.ipAddress ?? null,
            lastActive: new Date(session.updatedAt).getTime(),
        }))
        .sort((a, b) => Number(b.current) - Number(a.current) || b.lastActive - a.lastActive);
}

export default async function Page() {
    const viewer = await getViewer();
    const { session, user } = await requireSession("/command/account");
    const sessions = await getSessions(session.id);

    // two-step sign-in last, under the everyday settings
    const settings = (
        <>
            <AccountDetails
                name={viewer.user.name}
                company={viewer.user.company}
                accountType={viewer.role === "owner" ? "Property owner" : viewer.user.title}
            />
            <EmailSettings email={viewer.user.email} />
            <PasswordSettings />
            <SessionList sessions={sessions} />
            <TwoFactorSettings enabled={!!user.twoFactorEnabled} />
        </>
    );

    if (viewer.role !== "owner") {
        return <div className="grid min-w-0 gap-5">{settings}</div>;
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
                {settings}
                <NotificationSettings preferences={owner.notifications} />
            </div>
            <OwnerProperties properties={owner.properties} incidentCounts={incidentCounts} />
        </div>
    );
}
