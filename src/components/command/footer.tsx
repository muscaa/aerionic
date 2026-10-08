import { TextSpan } from "@/components/typography";

/** The portal's quiet sign-off, in place of the marketing footer. */
export function CommandFooter() {
    return (
        <footer className="mt-auto border-t border-border-soft">
            <div className="mx-auto w-full max-w-wrap px-6 py-6 lg:px-11">
                <TextSpan variant="muted-soft" size="eyebrow" font="mono2">
                    © 2026 Aerionic
                </TextSpan>
            </div>
        </footer>
    );
}
