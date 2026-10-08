"use client";

import { downloadFile } from "@client/download";
import { Button } from "@/components/ui/button";

export type DownloadButtonProps = Omit<React.ComponentProps<typeof Button>, "onClick"> & {
    filename: string;
    /** Built on the server, so the client only has to hand it over. */
    content: string;
    type?: string;
};

/** A button that saves `content` as `filename`. */
export function DownloadButton({ filename, content, type, ...props }: DownloadButtonProps) {
    return <Button {...props} onClick={() => downloadFile(filename, content, type)} />;
}
