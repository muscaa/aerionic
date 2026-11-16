"use server";

import { z } from "zod";
import { zfd } from "zod-form-data";
import { verifyFormCaptcha } from "@server/captcha";
import { deliverForm } from "@server/forms";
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

export interface DiscoveryState {
    /** field errors keyed by input name, from `treeifyError` */
    properties?: ReturnType<typeof z.treeifyError<z.infer<typeof discoverySchema>>>["properties"];
    /** what kept the form from being sent, for above the submit button */
    error?: string;
    sent?: boolean;
}

/** Sends the call request to the team, and the sender a copy; the form shows the field errors, or `error`. */
export async function discovery(_: unknown, formData: FormData): Promise<DiscoveryState> {
    const result = discoverySchema.safeParse(formData);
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
            subject: `Discovery call: ${data.company}`,
            intro: `${data.name} from ${data.company} asked for a partner discovery call.`,
            confirmation: {
                subject: "We've got your call request",
                text: `Thanks, ${data.name}. Partnerships will come back with two or three slots that match your preferred window. Here's what you sent.`,
            },
            fields: [
                ["Name", data.name],
                ["Email", data.email],
                ["Company", data.company],
                ["Role", data.role],
                ["Partner category", data.category],
                ["Company size", data.size],
                ["Regions", data.regions],
                ["Preferred window", data.window],
                ["Dates", data.dates],
                ["Timing", data.timing],
                ["Agenda", data.agenda],
            ],
        });
    } catch (error) {
        console.error("Couldn't deliver a discovery request:", error);
        return { error: "We couldn't send it just now. Try again in a minute." };
    }

    return { sent: true };
}
