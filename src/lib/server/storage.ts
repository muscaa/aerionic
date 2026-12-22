/**
 * Object storage for incident evidence: Cloudflare R2, through its S3 API (any S3-compatible store works, e.g. MinIO;
 * addresses are path-style, `<endpoint>/<bucket>/<key>`, which both take). The app
 * never holds the files: site agents upload straight to the bucket with a short-lived signed URL the app gives them, and
 * browsers download straight from it the same way. Signed with aws4fetch, the small signer Cloudflare's R2 docs use.
 *
 * Without S3_ENDPOINT, S3_BUCKET, S3_ACCESS_KEY and S3_SECRET_KEY, nothing is stored (`storageConfigured()`).
 */
import { AwsClient } from "aws4fetch";
import { envServer } from "@server/env";

/** How long an agent has to start an upload, and a browser can use a download link (a clip seeks with it as it plays). */
const UPLOAD_EXPIRES = 15 * 60;
const DOWNLOAD_EXPIRES = 60 * 60;

let client: AwsClient | undefined;

function bucket() {
    const { S3_ENDPOINT: endpoint, S3_BUCKET: name, S3_ACCESS_KEY: accessKeyId, S3_SECRET_KEY: secretAccessKey } = envServer;
    if (!endpoint || !name || !accessKeyId || !secretAccessKey) return null;
    client ??= new AwsClient({ accessKeyId, secretAccessKey, service: "s3", region: envServer.S3_REGION });
    return { client, base: `${endpoint}/${name}` };
}

export function storageConfigured() {
    return bucket() !== null;
}

function objectUrl(base: string, key: string) {
    return new URL(`${base}/${key.split("/").map(encodeURIComponent).join("/")}`);
}

async function presign(method: "GET" | "PUT", key: string, expires: number, params: Record<string, string> = {}) {
    const store = bucket();
    if (!store) throw new Error("Object storage isn't configured");
    const url = objectUrl(store.base, key);
    url.searchParams.set("X-Amz-Expires", String(expires));
    for (const [name, value] of Object.entries(params)) url.searchParams.set(name, value);
    const signed = await store.client.sign(new Request(url, { method }), { aws: { signQuery: true } });
    return signed.url;
}

/** A URL the agent PUTs the file to, valid for UPLOAD_EXPIRES. */
export function uploadUrl(key: string) {
    return presign("PUT", key, UPLOAD_EXPIRES);
}

/** A URL a browser loads the file from, valid for DOWNLOAD_EXPIRES; `download` names the file to save it as. */
export function downloadUrl(key: string, options: { contentType?: string; download?: string } = {}) {
    const params: Record<string, string> = {};
    if (options.contentType) params["response-content-type"] = options.contentType;
    if (options.download) params["response-content-disposition"] = `attachment; filename="${options.download.replace(/["\\]/g, "")}"`;
    return presign("GET", key, DOWNLOAD_EXPIRES, params);
}

/** The stored file's size in bytes, or null when there's no such file. */
export async function objectSize(key: string): Promise<number | null> {
    const store = bucket();
    if (!store) return null;
    const response = await store.client.fetch(objectUrl(store.base, key), { method: "HEAD" });
    if (response.status === 404) return null;
    if (!response.ok) throw new Error(`Storage answered ${response.status} for ${key}`);
    return Number(response.headers.get("content-length") ?? 0);
}

/** Deletes the files; ones already gone are fine. */
export async function deleteObjects(keys: string[]) {
    const store = bucket();
    if (!store) return;
    for (const key of keys) {
        const response = await store.client.fetch(objectUrl(store.base, key), { method: "DELETE" });
        if (!response.ok && response.status !== 404) {
            throw new Error(`Storage answered ${response.status} deleting ${key}`);
        }
    }
}
