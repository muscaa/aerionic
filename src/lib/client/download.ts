/** Hands the browser a generated file to save, without a round trip. */
export function downloadFile(name: string, content: string, type = "text/csv;charset=utf-8") {
    const url = URL.createObjectURL(new Blob([content], { type }));
    const link = document.createElement("a");
    link.href = url;
    link.download = name;
    document.body.append(link);
    link.click();
    link.remove();
    // give the download a moment to start before the blob goes away
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}
