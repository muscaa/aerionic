import { TextP } from "@/components/typography";
import { FieldError } from "@/components/ui/field";

/** A message above or below an auth form: how a step went (`status`) or what went wrong (`error`). */
export function AuthNotice({ status, error }: { status?: string; error?: string }) {
    if (error) return <FieldError>{error}</FieldError>;
    if (!status) return null;

    return (
        <TextP size="sm" role="status" className="border border-color2-line bg-color2-background px-4 py-3 text-foreground">
            {status}
        </TextP>
    );
}
