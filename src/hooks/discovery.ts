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
        /**
         * The action returns nothing once validation passes, so a state that is
         * no longer the initial `null` and carries no errors means accepted.
         */
        succeeded: state !== null && !state?.properties,
    };
}
