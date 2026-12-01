"use client";

import { discovery } from "@/actions/discovery";
import { useActionState } from "react";

export function useDiscovery() {
    const [state, action, isPending] = useActionState(discovery, null);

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
