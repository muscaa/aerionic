"use client";

import { contact } from "@/actions/contact";
import { useActionState } from "react";

export function useContact() {
    const [state, action, isPending] = useActionState(contact, null);

    return {
        state,
        action,
        isPending,
        /** Field errors keyed by input name, from `treeifyError`. */
        errors: state?.properties,
        /** Why it wasn't sent, when it's not one field's fault (captcha, mail). */
        error: state?.error,
        succeeded: state?.sent === true,
    };
}
