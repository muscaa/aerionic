import { and, eq } from "drizzle-orm";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { apiKey } from "@better-auth/api-key";
import { admin, captcha, twoFactor } from "better-auth/plugins";
import { db } from "@server/db";
import * as schema from "@server/db/schema";
import { envServer, isBuilding } from "@server/env";
import { envPublic } from "@shared/env";
import { sendMail } from "@server/mail";
import * as templates from "@server/mail/templates";
import { ac, DEFAULT_ROLE, nameFromEmail, roles } from "@shared/auth";

/** Whether a user can sign in with a password; accounts created by an admin start without one. */
async function hasPassword(userId: string) {
    const credentials = await db
        .select({ id: schema.account.id })
        .from(schema.account)
        .where(and(eq(schema.account.userId, userId), eq(schema.account.providerId, "credential")))
        .limit(1);
    return credentials.length > 0;
}

export const auth = betterAuth({
    appName: "Aerionic",
    database: drizzleAdapter(db, {
        provider: "pg",
        schema,
    }),
    baseURL: envPublic.NEXT_PUBLIC_URL,
    // `next build` loads this without the server env (see @server/env) and serves nothing: a throwaway secret and no logs
    // keep Better Auth from reporting the missing values there
    secret: isBuilding ? crypto.randomUUID() + crypto.randomUUID() : envServer.BETTER_AUTH_SECRET,
    logger: { disabled: isBuilding },
    // accounts are made by an admin once a customer is onboarded (the users page), not by signing up; an email has to
    // be verified before signing in, which choosing the first password from its emailed link does
    emailAndPassword: {
        enabled: true,
        disableSignUp: true,
        autoSignIn: false,
        requireEmailVerification: true,
        // the same link sets the first password of accounts created by an admin
        sendResetPassword: async ({ user, url }) => {
            const mail = (await hasPassword(user.id)) ? templates.resetPassword(url) : templates.choosePassword(url);
            await sendMail(user.email, mail);
        },
    },
    emailVerification: {
        sendOnSignUp: true,
        // signing in while unverified sends a new link
        sendOnSignIn: true,
        autoSignInAfterVerification: false,
        sendVerificationEmail: async ({ user, url }) => {
            await sendMail(user.email, templates.verifyEmail(url));
        },
    },
    user: {
        // the old address confirms the change, then the new one gets a verification email
        changeEmail: {
            enabled: true,
            sendChangeEmailConfirmation: async ({ user, newEmail, url }) => {
                await sendMail(user.email, templates.confirmEmailChange(newEmail, url));
            },
        },
        // no deleting one's own account: accounts are an admin's, from the users page, like signing up
    },
    databaseHooks: {
        user: {
            create: {
                // a name isn't required: without one it comes from the email, and an admin can set it
                before: async (user) => ({
                    data: { ...user, name: user.name.trim() || nameFromEmail(user.email) },
                }),
            },
        },
    },
    plugins: [
        // email codes only, enabled with `method: "otp"` which skips the verification step;
        // devices are trusted when the code is verified with trustDevice
        twoFactor({
            totpOptions: {
                disable: true,
            },
            otpOptions: {
                sendOTP: async ({ user, otp }) => {
                    await sendMail(user.email, templates.signInCode(otp));
                },
            },
        }),
        // roles and their permissions are in @shared/auth: owner (read), operator (read + respond), admin (all)
        admin({
            ac,
            roles,
            defaultRole: DEFAULT_ROLE,
            adminRoles: ["admin"],
        }),
        // site servers' keys (`@server/agents`): one per site server, made by an admin, sent by its agent in x-api-key.
        // Only hashes are kept; the key is shown once. Agents call in every minute, hence no rate limit.
        apiKey({
            defaultPrefix: "aer_site_",
            enableMetadata: true,
            rateLimit: { enabled: false },
        }),
        // Turnstile on sign up, sign in and password reset: the forms send its token in the x-captcha-response header
        ...(envServer.TURNSTILE_SECRET_KEY
            ? [captcha({ provider: "cloudflare-turnstile", secretKey: envServer.TURNSTILE_SECRET_KEY })]
            : []),
        // keep last, it sets the cookies of auth calls made from server actions
        nextCookies(),
    ],
    telemetry: {
        enabled: false,
    },
});

export type Session = typeof auth.$Infer.Session;
