/**
 * Roles and what each may do, shared by the server (`@server/auth`) and the auth client, so both check permissions
 * the same way. Better Auth's admin plugin stores the role on the user and checks these statements, e.g.
 * `auth.api.userHasPermission({ body: { userId, permissions: { incident: ["respond"] } } })`.
 *
 * These say *what* a role may do, not *where*: which properties an owner or operator works on is a separate
 * assignment, still to be modelled in the database.
 */
import { createAccessControl } from "better-auth/plugins/access";
import { adminAc, defaultStatements } from "better-auth/plugins/admin/access";

export const statements = {
    // `user` and `session`: the admin plugin's own, managing accounts
    ...defaultStatements,
    /** sites: their cameras, settings and status */
    property: ["create", "read", "update", "delete"],
    /** alarms: opening one, responding (drone, deterrence, dispatch, police) and resolving it */
    incident: ["create", "read", "respond", "resolve", "delete"],
    /** footage, stills and evidence packs */
    evidence: ["read", "export", "delete"],
} as const;

export const ac = createAccessControl(statements);

/** Views their own properties, their incidents and evidence; changes nothing. */
const owner = ac.newRole({
    property: ["read"],
    incident: ["read"],
    evidence: ["read", "export"],
});

/** Works the properties they're assigned to: handles alarms and changes site settings. */
const operator = ac.newRole({
    property: ["read", "update"],
    incident: ["create", "read", "respond", "resolve"],
    evidence: ["read", "export"],
});

/** Everything, everywhere, accounts included. */
const admin = ac.newRole({
    ...adminAc.statements,
    property: [...statements.property],
    incident: [...statements.incident],
    evidence: [...statements.evidence],
});

export const roles = { owner, operator, admin };

export type Role = keyof typeof roles;

/** Most access first; a user with several roles works as the first of these they have. */
export const ROLES = ["admin", "operator", "owner"] as const satisfies readonly Role[];

export const ROLE_LABELS: Record<Role, string> = {
    admin: "Admin",
    operator: "Operator",
    owner: "Property owner",
};

/**
 * The one role a user works as: the admin plugin stores roles comma-separated, and anything unknown counts as the
 * default, the least access.
 */
export function primaryRole(role: string | null | undefined): Role {
    const listed = (role ?? "").split(",").map((r) => r.trim());
    return ROLES.find((r) => listed.includes(r)) ?? DEFAULT_ROLE;
}

/** New accounts get the least access; an admin raises it. */
export const DEFAULT_ROLE: Role = "owner";

/** Actions asked for, by resource: `{ incident: ["respond"] }`. */
export type Permissions = { [R in keyof typeof statements]?: (typeof statements)[R][number][] };

/**
 * Whether a user's role allows every action asked for, the same check as the admin plugin's (roles are stored
 * comma-separated, any one of them is enough), without asking the server. Works with the session's user on the server
 * and the client; on the client it only decides what to show, the server checks again.
 */
export function can(user: { role?: string | null } | null | undefined, permissions: Permissions) {
    if (!user) return false;
    return (user.role || DEFAULT_ROLE)
        .split(",")
        .some((role) => roles[role.trim() as Role]?.authorize(permissions).success);
}

/** Whether a user may manage accounts and everything else. Works with the session's user on the server and the client. */
export function isAdmin(user: { role?: string | null } | null | undefined) {
    return user?.role === "admin";
}

/** The part of an email before the @, used as the name when none is given: "helen.marsh@ardley.co.uk" → "helen.marsh". */
export function nameFromEmail(email: string) {
    return email.split("@")[0];
}

/** A path of this site: one slash, then not another (`//other.site`) or a backslash (`/\other.site`). */
const localPath = /^\/(?![/\\])/;

/**
 * Where to go after signing in: a path of this site from the `redirect` search param, never another site. Browsers
 * drop tabs and newlines from urls (`/\t/evil.com` is `//evil.com`) and resolve dot segments (`/a/../..//evil.com` is
 * `//evil.com`), so it's resolved the way a browser would, and only kept when the result is still a path of this site.
 */
export function safeRedirect(value: unknown, fallback = "/command") {
    if (typeof value !== "string" || /[\u0000-\u001F\u007F]/.test(value) || !localPath.test(value)) {
        return fallback;
    }
    try {
        const base = "https://internal.invalid";
        const url = new URL(value, base);
        const path = url.pathname + url.search + url.hash;
        return url.origin === base && localPath.test(path) ? path : fallback;
    } catch {
        return fallback;
    }
}
