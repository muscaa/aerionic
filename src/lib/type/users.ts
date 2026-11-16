import type { Role } from "@shared/auth";

/** An account as the admin's users table shows it. */
export interface AdminUser {
    id: string;
    name: string;
    email: string;
    role: Role;
    /** suspended by an admin: can't sign in */
    banned: boolean;
    /** has confirmed their email; accounts an admin adds start confirmed */
    emailVerified: boolean;
    /** ms since the epoch */
    createdAt: number;
}

export type UserStatus = "active" | "unconfirmed" | "banned";
