import type { Owner } from "@type/command";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FieldGroup } from "@/components/ui/field";
import { FieldRow, TextField } from "@/components/sections/shared";

/** The owner's details, read-only until editing is supported. */
export function AccountDetails({ owner }: { owner: Owner }) {
    return (
        <Card size="sm">
            <CardHeader className="border-b border-border-soft">
                <CardTitle>Your details</CardTitle>
            </CardHeader>
            <CardContent>
                <FieldGroup className="gap-5">
                    <FieldRow>
                        <TextField id="account-name" label="Full name" defaultValue={owner.name} readOnly />
                        <TextField id="account-email" label="Email" type="email" defaultValue={owner.email} readOnly />
                    </FieldRow>
                    <FieldRow>
                        <TextField id="account-company" label="Company" defaultValue={owner.company} readOnly />
                        <TextField id="account-type" label="Account type" defaultValue="Property owner" readOnly />
                    </FieldRow>
                </FieldGroup>
            </CardContent>
        </Card>
    );
}
