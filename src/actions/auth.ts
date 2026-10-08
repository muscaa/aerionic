"use server";

/**
 * Placeholders. The sign-in and sign-up forms already post here, so wiring up
 * real auth means filling these in — nothing is validated or stored yet.
 */

// TODO: validate the credentials (FormData: email, password, keep), start a
// session and redirect to /command.
export async function login() {}

// TODO: validate (FormData: name, company, email, property_name, property_kind,
// address, password, password_confirm, terms), create the owner and their
// first property, start a session and redirect to /command.
export async function signup() {}
