"use server";

import { z } from "zod";
import { zfd } from "zod-form-data";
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

export async function contact(_: unknown, formData: FormData) {
    const result = contactSchema.safeParse(formData);
    if (!result.success) {
        return {
            properties: z.treeifyError(result.error).properties,
        };
    }

    const {
        name,
        email,
        company,
        phone,
        site_type,
        sites,
        location,
        perimeter,
        alarms,
        contact_pref,
        problem,
    } = result.data;

    // TODO implement message sending & maybe captcha verification
}
