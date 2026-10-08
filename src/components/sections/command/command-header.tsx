import type { Owner } from "@type/command";
import { TextH1, TextSpan } from "@/components/typography";

export function CommandHeader({ owner }: { owner: Owner }) {
    const [firstName] = owner.name.split(/\s+/);

    return (
        <header className="grid gap-5">
            <TextSpan variant="eyebrow" size="eyebrow" font="mono1">
                {owner.company}
            </TextSpan>
            <TextH1 size="h2">Welcome back, {firstName}</TextH1>
        </header>
    );
}
