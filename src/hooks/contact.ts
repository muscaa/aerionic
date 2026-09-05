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
        /**
         * The action returns nothing once validation passes, so a state that is
         * no longer the initial `null` and carries no errors means accepted.
         */
        succeeded: state !== null && !state?.properties,
    };
}
