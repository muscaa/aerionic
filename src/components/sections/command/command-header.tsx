import type { Owner, Property } from "@type/command";
import { TextH1, TextSpan } from "@/components/typography";
import { PropertySwitcher } from "./property-switcher";

export interface CommandHeaderProps {
    owner: Owner;
    property: Property;
}

export function CommandHeader({ owner, property }: CommandHeaderProps) {
    const [firstName] = owner.name.split(/\s+/);

    return (
        <header className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
            <div className="grid gap-5">
                <TextSpan variant="eyebrow" size="eyebrow" font="mono1">
                    {owner.company}
                </TextSpan>
                <TextH1 size="h2">Welcome back, {firstName}</TextH1>
            </div>

            {owner.properties.length > 1 && (
                <PropertySwitcher
                    properties={owner.properties.map(({ id, name }) => ({ id, name }))}
                    activeId={property.id}
                />
            )}
        </header>
    );
}
