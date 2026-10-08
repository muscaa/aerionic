"use client";

import type { Owner } from "@type/command";
import { Link } from "@/components/link";
import { Logo } from "@/components/logo";
import { Navbar, type NavLink } from "@/components/navbar";
import { AccountMenu } from "./account-menu";
import { PropertyMenu } from "./property-menu";

// TODO: switch Incidents to a typed `to` once its page exists.
const COMMAND_LINKS = [
    { label: "Property", to: "/command", exact: true },
    { label: "Incidents", href: "/command/incidents" },
] as const satisfies readonly NavLink[];

export interface CommandNavbarProps {
    owner: Owner;
    activePropertyId: string;
}

/** The marketing `Navbar`, carrying the portal's links, property picker and account menu. */
export function CommandNavbar({ owner, activePropertyId }: CommandNavbarProps) {
    return (
        <Navbar
            left={(
                <Logo render={<Link to="/command" aria-label="Aerionic — property overview" />} />
            )}
            links={COMMAND_LINKS}
            controls={(
                <>
                    <PropertyMenu
                        properties={owner.properties.map(({ id, name, kind }) => ({ id, name, kind }))}
                        activeId={activePropertyId}
                    />
                    <AccountMenu name={owner.name} email={owner.email} company={owner.company} />
                </>
            )}
        />
    );
}
