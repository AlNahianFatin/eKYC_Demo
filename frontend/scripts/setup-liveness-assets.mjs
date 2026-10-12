// Self-hosts the MediaPipe WASM runtime and the face landmarker model so the
// bank's pages never load code/models from a third-party CDN at runtime.
// Runs automatically after `npm install` (see "postinstall" in package.json).
import { cp, mkdir, access, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const wasmSrc = join(root, "node_modules/@mediapipe/tasks-vision/wasm");
const wasmDest = join(root, "public/mediapipe/wasm");
const modelDest = join(root, "public/models/face_landmarker.task");
const MODEL_URL =
    "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task";

const exists = (p) => access(p).then(() => true, () => false);

async function copyWasm() {
    if (!(await exists(wasmSrc))) {
        console.warn("[liveness] @mediapipe/tasks-vision not installed; skipping WASM copy.");
        return;
    }
    await mkdir(wasmDest, { recursive: true });
    await cp(wasmSrc, wasmDest, { recursive: true });
    console.log("[liveness] WASM runtime copied to public/mediapipe/wasm");
}

async function downloadModel() {
    if (await exists(modelDest)) {
        console.log("[liveness] Model already present.");
        return;
    }
    try {
        const res = await fetch(MODEL_URL);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        await mkdir(dirname(modelDest), { recursive: true });
        await writeFile(modelDest, Buffer.from(await res.arrayBuffer()));
        console.log("[liveness] Model downloaded to public/models/face_landmarker.task");
    } catch (err) {
        // Don't fail `npm install`; tell the developer how to fix it.
        console.warn(
            `[liveness] Could not download the face landmarker model (${err.message}).\n` +
                `           Download it manually and save it as public/models/face_landmarker.task:\n` +
                `           ${MODEL_URL}`,
        );
    }
}

await copyWasm();
await downloadModel();
