"use server";

/**
 * Placeholder the sign-up form posts to; nothing is validated or stored. Sign
 * in goes through the auth client (`@client/auth`), and accounts are created
 * by admins on the users page, with sign up closed on the server.
 */

// TODO: validate (FormData: name, company, email, property_name, property_kind,
// address, password, password_confirm, terms), create the owner and their
// first property, start a session and redirect to /command.
export async function signup() {}
