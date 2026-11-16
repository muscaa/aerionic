/** Every email the site sends: a subject and its message in the shared layout. */
import { EmailButton, EmailCode, EmailFields, EmailHeading, EmailLayout, EmailText } from "./layout";
import type { Mail } from ".";

const ignore = "If this wasn't you, you can ignore this email.";

/** A message with a button: a heading, what it's about, the button, and "ignore this if it wasn't you". */
function linkMail(options: { subject: string; text: string; button: string; url: string; ignorable?: boolean }): Mail {
    return {
        subject: options.subject,
        react: (
            <EmailLayout preview={options.text}>
                <EmailHeading>{options.subject}</EmailHeading>
                <EmailText>{options.text}</EmailText>
                <EmailButton href={options.url}>{options.button}</EmailButton>
                {options.ignorable !== false && <EmailText muted>{ignore}</EmailText>}
            </EmailLayout>
        ),
    };
}

export function verifyEmail(url: string): Mail {
    return linkMail({
        subject: "Verify your email",
        text: "Confirm this address to finish setting up your Aerionic account.",
        button: "Verify email",
        url,
    });
}

export function signInCode(code: string): Mail {
    const subject = "Your sign-in code";
    const text = "Enter this code to finish signing in. It expires in a few minutes.";
    return {
        subject,
        react: (
            <EmailLayout preview={text}>
                <EmailHeading>{subject}</EmailHeading>
                <EmailText>{text}</EmailText>
                <EmailCode code={code} />
                <EmailText muted>If you didn&apos;t try to sign in, change your password: someone else knows it.</EmailText>
            </EmailLayout>
        ),
    };
}

export function resetPassword(url: string): Mail {
    return linkMail({
        subject: "Reset your password",
        text: "Someone asked to reset the password of your Aerionic account. The link works once and expires in an hour.",
        button: "Choose a new password",
        url,
    });
}

/** For accounts an admin created: the same link as a reset, for the first password. */
export function choosePassword(url: string): Mail {
    return linkMail({
        subject: "Your Aerionic account is ready",
        text: "An account was created for you. Choose a password to sign in. The link expires in an hour; ask for a new one from the sign-in page if it does.",
        button: "Choose a password",
        url,
        ignorable: false,
    });
}

export function confirmEmailChange(newEmail: string, url: string): Mail {
    return linkMail({
        subject: "Confirm your new email",
        text: `Someone asked to change your account's email to ${newEmail}. Confirm it, then verify the new address from the email it gets.`,
        button: "Confirm the change",
        url,
    });
}

export function confirmAccountDeletion(url: string): Mail {
    return linkMail({
        subject: "Delete your account",
        text: "Someone asked to delete your Aerionic account. This removes it for good.",
        button: "Delete my account",
        url,
    });
}

type Fields = [label: string, value: string | undefined][];

/** A form from the site, for the team; replying answers whoever sent it. */
export function formSubmission(options: { subject: string; intro: string; fields: Fields; replyTo: string }): Mail {
    return {
        subject: options.subject,
        replyTo: options.replyTo,
        react: (
            <EmailLayout preview={options.intro}>
                <EmailHeading>{options.subject}</EmailHeading>
                <EmailText>{options.intro}</EmailText>
                <EmailFields fields={options.fields} />
                <EmailText muted>Reply to this email to answer them.</EmailText>
            </EmailLayout>
        ),
    };
}

/** Tells whoever sent a form that it arrived, with a copy of it; replying reaches the team. */
export function formReceived(options: { subject: string; text: string; fields: Fields; replyTo?: string }): Mail {
    return {
        subject: options.subject,
        replyTo: options.replyTo,
        react: (
            <EmailLayout preview={options.text}>
                <EmailHeading>{options.subject}</EmailHeading>
                <EmailText>{options.text}</EmailText>
                <EmailFields fields={options.fields} />
                <EmailText muted>Reply to this email to add anything; it goes to the same team.</EmailText>
            </EmailLayout>
        ),
    };
}
