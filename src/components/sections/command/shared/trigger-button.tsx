import { Button } from "@/components/ui/button";

/**
 * How the button that opens a dialog looks, and what it says. Pages describe the button rather than build it: a
 * dialog merges its trigger props into the button it's given, and a button element made in a server page reaches the
 * client as a lazy reference, which merges differently on the server and in the browser and breaks hydration. So the
 * dialog, a client component, makes the button itself from this.
 */
export type TriggerButton = Pick<React.ComponentProps<typeof Button>, "variant" | "size" | "className"> & {
    /** the icon and text inside it */
    label: React.ReactNode;
};

/** The button for a dialog's `<DialogTrigger render={…}>`; its label goes in as the trigger's children. */
export function triggerButton({ variant, size, className }: TriggerButton) {
    return <Button variant={variant} size={size} className={className} />;
}
