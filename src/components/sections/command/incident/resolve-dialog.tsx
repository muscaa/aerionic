"use client";

import { useActionState } from "react";
import { CircleCheckBigIcon } from "lucide-react";

import { resolveIncident } from "@/actions/command";
import { OUTCOMES, type Classification, type Outcome } from "@type/command";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { FieldGroup } from "@/components/ui/field";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { FieldShell, TextField } from "@/components/sections/shared";

/** The likeliest outcome given how the event was reviewed. */
function suggest(classification: Classification | null): Outcome {
    if (classification === "False alarm") return "False alarm";
    if (classification === "Vehicle") return "Authorised vehicle";
    return "Resolved on site";
}

const OUTCOME_ITEMS = OUTCOMES.map((o) => ({ value: o, label: o }));

export interface ResolveDialogProps {
    incidentId: string;
    classification: Classification | null;
}

/** Records the outcome, closes the incident and files it with the property's history. */
export function ResolveDialog({ incidentId, classification }: ResolveDialogProps) {
    const [state, action, isPending] = useActionState(resolveIncident, null);
    const errors = state?.properties;

    return (
        <Dialog>
            <DialogTrigger render={<Button variant="outline" size="lg" className="w-full" />}>
                <CircleCheckBigIcon data-icon="inline-start" />
                Resolve incident
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Resolve {incidentId}</DialogTitle>
                    <DialogDescription>
                        Saving the outcome closes the incident and writes it to the record with its evidence.
                    </DialogDescription>
                </DialogHeader>
                <form action={action}>
                    <input type="hidden" name="id" value={incidentId} />
                    <FieldGroup className="gap-5">
                        <FieldShell id="resolve-outcome" label="Outcome" required errors={errors?.outcome?.errors}>
                            <Select name="outcome" items={OUTCOME_ITEMS} defaultValue={suggest(classification)}>
                                <SelectTrigger id="resolve-outcome">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {OUTCOME_ITEMS.map((o) => (
                                        <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </FieldShell>
                        <FieldShell id="resolve-note" label="Operator note" description="Optional — what closed the incident.">
                            <Textarea id="resolve-note" name="note" className="min-h-24" />
                        </FieldShell>
                        <TextField
                            id="resolve-police"
                            name="policeRef"
                            label="Police reference"
                            description="If the police were called: the crime or log number they gave."
                            maxLength={60}
                            autoComplete="off"
                            errors={errors?.policeRef?.errors}
                        />
                    </FieldGroup>
                    <DialogFooter className="mt-8">
                        <Button type="submit" disabled={isPending}>
                            <CircleCheckBigIcon data-icon="inline-start" />
                            {isPending ? "Saving…" : "Save outcome"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
