/**
 * Frigate's alerts, from the MQTT broker on this machine (`<prefix>/reviews`). A review that becomes an alert is an
 * alarm for the app, plus its snapshot; when it ends, its clip. Detections that aren't alerts (a car parked in view,
 * say) stay in Frigate. Only cameras the agent set up (`cam-<camera id>`) count.
 */
import mqtt from "mqtt";
import { env } from "./env";
import { enqueue, SEGMENT_DELAY } from "./jobs";
import { state } from "./state";

const CAMERA = /^cam-([0-9a-f-]{36})$/;

/** The part of Frigate's review message that's used. */
interface Review {
    id: string;
    camera: string;
    /** seconds since the epoch */
    start_time: number;
    end_time?: number | null;
    severity: "alert" | "detection";
    data?: { detections?: string[]; objects?: string[]; zones?: string[] };
}

interface ReviewMessage {
    type: "new" | "update" | "end";
    before?: Review;
    after?: Review;
}

/** Whether the alarm was already sent, or is waiting to be. */
function known(externalId: string) {
    return externalId in state.alarms || state.jobs.some((job) => job.kind === "alarm" && job.alarm.externalId === externalId);
}

function handle(message: ReviewMessage) {
    const review = message.after;
    const cameraId = review && CAMERA.exec(review.camera)?.[1];
    if (!review || !cameraId || review.severity !== "alert") return;
    const externalId = `frigate:${review.id}`;
    const detections = review.data?.detections ?? [];

    // just became an alert: new as one, or a detection upgraded (someone walked into a required zone, say); once,
    // even if the broker delivers it again
    const becameAlert = message.type === "new" || (message.type === "update" && message.before?.severity !== "alert");
    if (becameAlert && !known(externalId)) {
        // labels like "person-verified" are sub-labels; the object is before the dash
        const labels = [...new Set((review.data?.objects ?? []).map((label) => label.split("-")[0]))];
        enqueue({ kind: "alarm", alarm: { cameraId, labels, zones: review.data?.zones ?? [], source: "frigate", externalId, at: Math.round(review.start_time * 1000) } });
        if (detections[0]) enqueue({ kind: "snapshot", externalId, cameraId, eventId: detections[0], at: Math.round(review.start_time * 1000) });
        console.log(`[frigate] alert ${review.id} on ${review.camera}: ${labels.join(", ") || "something"}`);
    }

    if (message.type === "end" && review.end_time) {
        const pre = state.config?.site.preEventSeconds ?? 10;
        const post = state.config?.site.postEventSeconds ?? 10;
        enqueue({
            kind: "clip",
            externalId,
            cameraId,
            camera: review.camera,
            start: review.start_time - pre,
            end: review.end_time + post,
            detections,
            // once Frigate has saved the last of it
            next: Date.now() + (post + SEGMENT_DELAY) * 1000,
        });
    }
}

export function startReviews() {
    const topic = `${env.FRIGATE_TOPIC_PREFIX}/reviews`;
    const client = mqtt.connect(env.MQTT_URL, { clientId: `aerionic-agent-${process.pid}`, reconnectPeriod: 5_000 });
    client.on("connect", () => {
        client.subscribe(topic, { qos: 1 });
        console.log(`[frigate] listening for alerts on ${env.MQTT_URL} (${topic})`);
    });
    client.on("error", (error) => console.error("[frigate] MQTT:", error.message));
    client.on("message", (_, payload) => {
        try {
            handle(JSON.parse(payload.toString()) as ReviewMessage);
        } catch (error) {
            console.error("[frigate] couldn't read a review:", error);
        }
    });
}
