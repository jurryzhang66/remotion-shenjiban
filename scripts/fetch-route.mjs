import { writeFileSync, existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

const projectRoot = resolve(import.meta.dirname, "..");
const envPath = resolve(projectRoot, ".env");
const outPath = resolve(projectRoot, "src/route-data.json");

function readEnv(path) {
  const result = {};
  if (!existsSync(path)) return result;
  const txt = readFileSync(path, "utf8");
  for (const line of txt.split(/\r?\n/)) {
    const t = line.trim();
    if (!t || t.startsWith("#")) continue;
    const eq = t.indexOf("=");
    if (eq <= 0) continue;
    const k = t.slice(0, eq).trim();
    let v = t.slice(eq + 1).trim();
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) {
      v = v.slice(1, -1);
    }
    result[k] = v;
  }
  return result;
}

const env = readEnv(envPath);
const key = env.AMAP_SERVER_KEY || process.env.AMAP_SERVER_KEY || "";

const waypoints = [
  { name: "天府广场", lng: 104.0668, lat: 30.6574 },
  { name: "成华大道一段", lng: 104.0985, lat: 30.6678 },
  { name: "二仙桥地铁站", lng: 104.135, lat: 30.6869 },
];

if (!key) {
  console.warn("[fetch-route] 未检测到 AMAP_SERVER_KEY,跳过真实路线拉取,保留预设坐标。");
  console.warn("  请在 .env 填入高德 Web 服务 Key(类型:Web服务),再运行: node scripts/fetch-route.mjs");
  process.exit(0);
}

const origin = `${waypoints[0].lng},${waypoints[0].lat}`;
const destination = `${waypoints[waypoints.length - 1].lng},${waypoints[waypoints.length - 1].lat}`;
const midpoints = waypoints.slice(1, -1).map((w) => `${w.lng},${w.lat}`).join("|");

const url = `https://restapi.amap.com/v3/direction/driving?key=${key}&origin=${origin}&destination=${destination}&waypoints=${encodeURIComponent(midpoints)}&output=json&strategy=10&extensions=all`;

console.log("[fetch-route] 调用高德驾车路径规划 API ...");

const resp = await fetch(url);
const data = await resp.json();

if (data.status !== "1") {
  console.error("[fetch-route] API 调用失败:", data);
  process.exit(1);
}

const paths = data.route?.paths ?? [];
if (!paths.length) {
  console.error("[fetch-route] 返回数据中无路径:", JSON.stringify(data).slice(0, 500));
  process.exit(1);
}

const steps = paths[0].steps ?? [];
const polyline = [];
for (const step of steps) {
  if (!step.polyline) continue;
  for (const pair of step.polyline.split(";")) {
    const [lngStr, latStr] = pair.split(",");
    const lng = Number(lngStr);
    const lat = Number(latStr);
    if (Number.isFinite(lng) && Number.isFinite(lat)) polyline.push([lng, lat]);
  }
}

if (!polyline.length) {
  console.error("[fetch-route] 步骤坐标解析为空,原始步骤片段:", JSON.stringify(steps[0]).slice(0, 500));
  process.exit(1);
}

const output = {
  _comment: "来自高德驾车路径规划 API,运行 node scripts/fetch-route.mjs 可更新。waypoints 为途径点,polyline 是逐点坐标(lng,lat)",
  waypoints,
  distance: Number(paths[0].distance) || 0,
  duration: Number(paths[0].duration) || 0,
  polyline,
};

writeFileSync(outPath, JSON.stringify(output, null, 2), "utf8");
console.log(`[fetch-route] 完成!共 ${polyline.length} 个坐标点,写入 src/route-data.json。距离 ${Math.round(output.distance)}m,预计耗时 ${Math.round(output.duration / 60)}min`);
