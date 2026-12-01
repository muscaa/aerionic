"use server";

import { z } from "zod";
import { zfd } from "zod-form-data";
import { verifyFormCaptcha } from "@server/captcha";
import { deliverForm } from "@server/forms";
import {
    ALARM_VOLUMES,
    CONTACT_PREFERENCES,
    PERIMETERS,
    SITE_COUNTS,
    SITE_TYPES,
} from "@type/contact";

const contactSchema = zfd.formData({
    name: zfd.text(z.string("Tell us your name.")),
    email: zfd.text(z.email("Enter a valid work email.")),
    company: zfd.text(z.string("Tell us your company.")),
    phone: zfd.text(z.string().optional()),

    site_type: zfd.text(z.enum(SITE_TYPES, "Choose a site type.")),
    sites: zfd.text(z.enum(SITE_COUNTS, "Choose how many sites.")),
    location: zfd.text(z.string("Tell us where the site is.")),
    perimeter: zfd.text(z.enum(PERIMETERS).optional()),

    alarms: zfd.text(z.enum(ALARM_VOLUMES).optional()),
    contact_pref: zfd.text(z.enum(CONTACT_PREFERENCES).optional()),

    problem: zfd.text(z.string("Tell us what you are trying to solve.")),
    consent: zfd
        .checkbox()
        .refine((checked) => checked, "Please confirm before sending."),
});

export interface ContactState {
    /** field errors keyed by input name, from `treeifyError` */
    properties?: ReturnType<typeof z.treeifyError<z.infer<typeof contactSchema>>>["properties"];
    /** what kept the form from being sent, for above the submit button */
    error?: string;
    sent?: boolean;
}

/** Sends the enquiry to the team, and the sender a copy; the form shows the field errors, or `error`. */
export async function contact(_: unknown, formData: FormData): Promise<ContactState> {
    const result = contactSchema.safeParse(formData);
    if (!result.success) {
        return {
            properties: z.treeifyError(result.error).properties,
        };
    }
    if (!(await verifyFormCaptcha(formData))) {
        return { error: "We couldn't check you're not a bot. Try sending it again." };
    }

    const data = result.data;
    try {
        await deliverForm({
            sender: { name: data.name, email: data.email },
            subject: `Site enquiry: ${data.company}`,
            intro: `${data.name} from ${data.company} sent the site details below.`,
            confirmation: {
                subject: "We've got your site details",
                text: `Thanks, ${data.name}. Our site team will review the layout and come back with a recommended tier and what a pilot would involve. Here's what you sent.`,
            },
            fields: [
                ["Name", data.name],
                ["Email", data.email],
                ["Company", data.company],
                ["Phone", data.phone],
                ["Site type", data.site_type],
                ["Sites", data.sites],
                ["Location", data.location],
                ["Perimeter", data.perimeter],
                ["Alarms a week", data.alarms],
                ["Contact by", data.contact_pref],
                ["What they're solving", data.problem],
            ],
        });
    } catch (error) {
        console.error("Couldn't deliver a contact enquiry:", error);
        return { error: "We couldn't send it just now. Try again in a minute." };
    }

    return { sent: true };
}
