"use client";

import { startTransition } from "react";

/**
 * An `onSubmit` that sends the form to a `useActionState` action without React clearing it. `<form action>` resets
 * every field once the action finishes, even when the server refused the input, so whoever filled it in would have to
 * start over. Here the fields keep what was typed; a dialog that closes on success starts fresh anyway.
 */
export function keepValues(action: (formData: FormData) => void) {
    return (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        startTransition(() => action(formData));
    };
}
