"use client";

import { contact } from "@/actions/contact";
import { useActionState } from "react";

export function useContact() {
    const [state, action, isPending] = useActionState(contact, null);

    return {
        state,
        action,
        isPending,
    };
}
