/** RFC 4180 CSV: every field quoted, embedded quotes doubled, CRLF line ends. */
export function toCsv(rows: readonly (readonly (string | number)[])[]) {
    return rows
        .map((row) => row.map((field) => `"${String(field).replace(/"/g, '""')}"`).join(","))
        .join("\r\n");
}
