/** One place the user is signed in, as their account page lists it. */
export interface AccountSession {
    id: string;
    /** what revoking it takes; only ever the user's own */
    token: string;
    /** the session this page was opened with */
    current: boolean;
    /** "Firefox on Linux", from the user agent */
    device: string;
    ipAddress: string | null;
    /** ms since the epoch */
    lastActive: number;
}
