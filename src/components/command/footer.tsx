import { TextSpan } from "@/components/typography";

/** The portal's quiet sign-off, in place of the marketing footer. */
export function CommandFooter() {
    return (
        <footer className="mt-auto border-t border-border-soft">
            <div className="mx-auto flex w-full max-w-wrap flex-wrap items-center justify-between gap-x-8 gap-y-2 px-6 py-6 lg:px-11">
                <TextSpan variant="muted-soft" size="eyebrow" font="mono2">
                    © 2026 Aerionic
                </TextSpan>
                <TextSpan variant="muted-soft" size="label" font="mono1">
                    Your incident records are visible only to you
                </TextSpan>
            </div>
        </footer>
    );
}
