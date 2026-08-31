"use server";

import { z } from "zod";
import { zfd } from "zod-form-data";

const contactSchema = zfd.formData({
    email: zfd.text(z.email()),
});

export async function contact(_: unknown, formData: FormData) {
    const result = contactSchema.safeParse(formData);
    if (!result.success) {
        return {
            properties: z.treeifyError(result.error).properties,
        };
    }

    const { email } = result.data;

    
}
