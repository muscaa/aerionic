import { toNextJsHandler } from "better-auth/next-js";
import { auth } from "@server/auth";

/** Better Auth's endpoints (sign in, sign up, reset, admin…), which the auth client calls. */
export const { GET, POST } = toNextJsHandler(auth);
