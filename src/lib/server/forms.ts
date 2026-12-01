/**
 * Delivering the site's public forms (contact, discovery): the team gets the answers, and whoever sent them a copy
 * saying it arrived. Without `CONTACT_INBOX_ADDRESS` the team's copy is printed to the server's console.
 */
import { envServer } from "@server/env";
import { sendMail } from "@server/mail";
import * as templates from "@server/mail/templates";

export interface FormDelivery {
    /** who sent it; the team's replies go to them */
    sender: { name: string; email: string };
    /** for the team's copy */
    subject: string;
    intro: string;
    /** for the sender's copy */
    confirmation: { subject: string; text: string };
    fields: [label: string, value: string | undefined][];
}

/** Throws when an email couldn't be sent, so the form can say so instead of claiming it went. */
export async function deliverForm({ sender, subject, intro, confirmation, fields }: FormDelivery) {
    const inbox = envServer.CONTACT_INBOX_ADDRESS;
    const team = templates.formSubmission({ subject, intro, fields, replyTo: sender.email });

    if (inbox) {
        await sendMail(inbox, team);
    } else {
        console.info(`\n[form] ${subject} (CONTACT_INBOX_ADDRESS isn't set)\n${fields.map(([label, value]) => `${label}: ${value ?? ""}`).join("\n")}\n`);
    }

    await sendMail(sender.email, templates.formReceived({ ...confirmation, fields, replyTo: inbox }));
}
