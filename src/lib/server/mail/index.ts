/**
 * Sending emails, through Resend. Without `RESEND_API_KEY`, as in development, they're printed to the server's console
 * instead, as plain text.
 */
import { render } from "@react-email/components";
import { Resend } from "resend";
import { envServer } from "@server/env";

export interface Mail {
    subject: string;
    /** the message, a React Email component; see `templates.tsx` */
    react: React.ReactElement;
    /** where replies go, instead of the sender's no-reply address */
    replyTo?: string;
}

const senderName = "Aerionic";
const resend = envServer.RESEND_API_KEY ? new Resend(envServer.RESEND_API_KEY) : null;

/** Sends an email; it throws when Resend refuses it, so the caller's request fails visibly instead of silently. */
export async function sendMail(to: string, mail: Mail) {
    const [html, text] = await Promise.all([render(mail.react), render(mail.react, { plainText: true })]);

    if (!resend) {
        console.info(`\n[mail] to: ${to}\n[mail] subject: ${mail.subject}${mail.replyTo ? `\n[mail] reply to: ${mail.replyTo}` : ""}\n${text}\n`);
        return;
    }

    const { error } = await resend.emails.send({
        from: `${senderName} <${envServer.MAIL_SENDER_ADDRESS}>`,
        to,
        subject: mail.subject,
        replyTo: mail.replyTo,
        html,
        text,
    });
    if (error) {
        throw new Error(`Resend didn't send "${mail.subject}" to ${to}: ${error.message}`);
    }
}
