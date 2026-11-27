// Копирует воркер MapLibre в public/ приложения: бандлер не отдаёт его отдельным модулем.
// Запускается из postinstall приложения: node ../../scripts/copy-vendor.mjs public/vendor
import { copyFileSync, mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";

const out = path.resolve(process.cwd(), process.argv[2] ?? "public/vendor");
const require = createRequire(path.join(process.cwd(), "package.json"));
const dist = path.dirname(require.resolve("maplibre-gl/dist/maplibre-gl.css"));
mkdirSync(out, { recursive: true });
copyFileSync(path.join(dist, "maplibre-gl-worker.mjs"), path.join(out, "maplibre-gl-worker.mjs"));
console.log(`vendor: maplibre-gl-worker.mjs → ${path.relative(process.cwd(), out)}`);
