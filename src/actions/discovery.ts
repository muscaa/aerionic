"use server";

import { z } from "zod";
import { zfd } from "zod-form-data";
import {
    COMPANY_SIZES,
    PARTNER_CATEGORIES,
    TIMINGS,
    TIME_WINDOWS,
} from "@type/discovery";

const discoverySchema = zfd.formData({
    name: zfd.text(z.string("Tell us your name.")),
    email: zfd.text(z.email("Enter a valid work email.")),
    company: zfd.text(z.string("Tell us your company.")),
    role: zfd.text(z.string().optional()),

    category: zfd.text(z.enum(PARTNER_CATEGORIES, "Choose a partner category.")),
    size: zfd.text(z.enum(COMPANY_SIZES).optional()),
    regions: zfd.text(z.string("Tell us where you operate.")),
    window: zfd.text(z.enum(TIME_WINDOWS, "Choose a time window.")),

    dates: zfd.text(z.string().optional()),
    timing: zfd.text(z.enum(TIMINGS).optional()),

    agenda: zfd.text(z.string("Tell us what you would like to cover.")),
    consent: zfd
        .checkbox()
        .refine((checked) => checked, "Please confirm before sending."),
});

export async function discovery(_: unknown, formData: FormData) {
    const result = discoverySchema.safeParse(formData);
    if (!result.success) {
        return {
            properties: z.treeifyError(result.error).properties,
        };
    }

    const {
        name,
        email,
        company,
        role,
        category,
        size,
        regions,
        window,
        dates,
        timing,
        agenda,
    } = result.data;

    // TODO implement message sending & maybe captcha verification
}
