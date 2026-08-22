/**
 * 高德驾车路线 → GPX 轨迹导出
 *
 * 用法:
 *   # 用地名
 *   node scripts/export-gpx.mjs --from="成都天府广场" --to="二仙桥地铁站"
 *
 *   # 用经纬度 (lng,lat)
 *   node scripts/export-gpx.mjs --from=104.0668,30.6574 --to=104.1350,30.6869
 *
 *   # 完整参数
 *   node scripts/export-gpx.mjs \
 *     --from="成都天府广场" \
 *     --to="二仙桥地铁站" \
 *     --waypoints="成华大道一段" \
 *     --name="寻瓜之路" \
 *     --output=out/route.gpx
 *
 * 输出:GPX 1.1 格式,包含 <trk><trkseg><trkpt> 轨迹点
 * 时间戳按距离和平均速度推算,可导入 Strava / 两步路 / 六只脚 / Google Earth 等
 */
import { writeFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

// ---------------- 参数解析 ----------------
function parseArgs() {
  const args = process.argv.slice(2);
  const opts = {
    from: "",
    to: "",
    waypoints: "",
    name: "高德驾车路线",
    output: "",
    strategy: "3", // 默认不走高速(走国道)
    coords: "wgs84", // 默认输出 WGS-84(导入 Google Earth/奥维)
  };
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    const m = /^--([^=]+)=(.*)$/.exec(a);
    if (m) {
      opts[m[1]] = m[2];
    } else if (a.startsWith("--")) {
      const key = a.slice(2);
      const val = args[i + 1];
      if (val && !val.startsWith("--")) {
        opts[key] = val;
        i++;
      }
    }
  }
  if (!opts.from || !opts.to) {
    console.error("用法: node scripts/export-gpx.mjs --from=<地名或lng,lat> --to=<地名或lng,lat> [--waypoints=...] [--strategy=3] [--coords=wgs84] [--name=...] [--output=...]");
    console.error("strategy: 0=速度优先 1=费用 2=距离 3=不走高速(默认,国道优先) 4=高速优先 6=不走高速+避免收费");
    console.error("coords:   wgs84(默认,Google Earth/奥维) | gcj02(高德/Google Maps 中国版) | bd09(百度)");
    console.error("示例:");
    console.error('  node scripts/export-gpx.mjs --from="成都天府广场" --to="二仙桥地铁站"');
    console.error("  node scripts/export-gpx.mjs --from=104.0668,30.6574 --to=104.1350,30.6869");
    console.error('  node scripts/export-gpx.mjs --from="A" --to="B" --strategy=4  # 走高速');
    process.exit(1);
  }
  return opts;
}

// ---------------- .env 读取 ----------------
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

const projectRoot = resolve(import.meta.dirname, "..");
const env = readEnv(resolve(projectRoot, ".env"));
const AMAP_KEY = env.AMAP_SERVER_KEY || process.env.AMAP_SERVER_KEY || "";
if (!AMAP_KEY) {
  console.error("[export-gpx] 缺少 AMAP_SERVER_KEY,请在 .env 中填入高德 Web 服务 Key");
  process.exit(1);
}

// ---------------- 地理编码:地名 → 经纬度 ----------------
async function geocode(address) {
  const url = `https://restapi.amap.com/v3/geocode/geo?key=${AMAP_KEY}&address=${encodeURIComponent(
    address
  )}`;
  const resp = await fetch(url);
  const data = await resp.json();
  if (data.status !== "1" || !data.geocodes?.length) {
    throw new Error(`地理编码失败: "${address}" - ${JSON.stringify(data).slice(0, 300)}`);
  }
  const loc = data.geocodes[0].location; // "lng,lat"
  const [lng, lat] = loc.split(",").map(Number);
  return { lng, lat, formatted: data.geocodes[0].formatted_address || address };
}

// ---------------- 解析输入(地名 or 经纬度) ----------------
async function parsePoint(input) {
  const m = /^(-?\d+(?:\.\d+)?),\s*(-?\d+(?:\.\d+)?)$/.exec(input.trim());
  if (m) {
    // 高德要求 lng,lat 顺序;用户给的可能是 lng,lat 或 lat,lng,我们按 lng,lat 处理
    return { lng: Number(m[1]), lat: Number(m[2]), formatted: input };
  }
  // 当地名处理
  return await geocode(input);
}

// ---------------- 驾车路径规划 ----------------
// 高德 strategy 参数:
//   0=速度优先 / 1=费用优先 / 2=距离优先 / 3=不走高速 / 4=高速优先
//   6=不走高速且避免收费 / 10=躲避拥堵且距离优先 / 12=躲避拥堵且大路优先
// 默认 3(不走高速,走国道/省道),可通过 --strategy 覆盖
async function fetchDrivingRoute(origin, destination, waypoints = [], strategy = 3) {
  const originStr = `${origin.lng},${origin.lat}`;
  const destStr = `${destination.lng},${destination.lat}`;
  const wpStr = waypoints.map((w) => `${w.lng},${w.lat}`).join("|");
  const url =
    `https://restapi.amap.com/v3/direction/driving?key=${AMAP_KEY}` +
    `&origin=${originStr}&destination=${destStr}` +
    (wpStr ? `&waypoints=${encodeURIComponent(wpStr)}` : "") +
    `&strategy=${strategy}&extensions=all&output=json`;
  console.log(`[export-gpx] 调用驾车路径规划 API (strategy=${strategy}) ...`);
  const resp = await fetch(url);
  const data = await resp.json();
  if (data.status !== "1") {
    throw new Error(`路径规划失败: ${JSON.stringify(data).slice(0, 500)}`);
  }
  const paths = data.route?.paths ?? [];
  if (!paths.length) throw new Error("返回数据无路径");
  const path = paths[0];
  const steps = path.steps ?? [];
  const polyline = [];
  for (const step of steps) {
    if (!step.polyline) continue;
    for (const pair of step.polyline.split(";")) {
      const [lngStr, latStr] = pair.split(",");
      const lng = Number(lngStr);
      const lat = Number(latStr);
      if (Number.isFinite(lng) && Number.isFinite(lat)) {
        polyline.push([lng, lat]);
      }
    }
  }
  return {
    polyline,
    distance: Number(path.distance) || 0,
    duration: Number(path.duration) || 0,
  };
}

// ---------------- 距离计算(Haversine) ----------------
function haversineMeters(a, b) {
  const R = 6371000;
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(b[1] - a[1]);
  const dLng = toRad(b[0] - a[0]);
  const lat1 = toRad(a[1]);
  const lat2 = toRad(b[1]);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

// ---------------- 坐标系转换 ----------------
// 高德 API 返回 GCJ-02(火星坐标系),导入 Google Earth/奥维等 WGS-84 应用会偏移 50~500m
// 这里实现 GCJ-02 → WGS-84 转换,保证 GPX 在国际标准卫星图上对齐
const PI = Math.PI;
const A = 6378245.0;
const EE = 0.00669342162296594323;

function transformLat(x, y) {
  let ret = -100.0 + 2.0 * x + 3.0 * y + 0.2 * y * y + 0.1 * x * y + 0.2 * Math.sqrt(Math.abs(x));
  ret += (20.0 * Math.sin(6.0 * x * PI) + 20.0 * Math.sin(2.0 * x * PI)) * 2.0 / 3.0;
  ret += (20.0 * Math.sin(y * PI) + 40.0 * Math.sin(y / 3.0 * PI)) * 2.0 / 3.0;
  ret += (160.0 * Math.sin(y / 12.0 * PI) + 320 * Math.sin(y * PI / 30.0)) * 2.0 / 3.0;
  return ret;
}
function transformLng(x, y) {
  let ret = 300.0 + x + 2.0 * y + 0.1 * x * x + 0.1 * x * y + 0.1 * Math.sqrt(Math.abs(x));
  ret += (20.0 * Math.sin(6.0 * x * PI) + 20.0 * Math.sin(2.0 * x * PI)) * 2.0 / 3.0;
  ret += (20.0 * Math.sin(x * PI) + 40.0 * Math.sin(x / 3.0 * PI)) * 2.0 / 3.0;
  ret += (150.0 * Math.sin(x / 12.0 * PI) + 150.0 * Math.sin(x / 30.0 * PI)) * 2.0 / 3.0;
  return ret;
}

// GCJ-02 (火星坐标) → WGS-84 (国际标准)
// 输入: [lng, lat] 高德坐标  输出: [lng, lat] WGS-84 坐标
function gcj02ToWgs84(lng, lat) {
  let dLat = transformLat(lng - 105.0, lat - 35.0);
  let dLng = transformLng(lng - 105.0, lat - 35.0);
  const radLat = (lat / 180.0) * PI;
  let magic = Math.sin(radLat);
  magic = 1 - EE * magic * magic;
  const sqrtMagic = Math.sqrt(magic);
  dLat = (dLat * 180.0) / (((A * (1 - EE)) / (magic * sqrtMagic)) * PI);
  dLng = (dLng * 180.0) / ((A / sqrtMagic) * Math.cos(radLat) * PI);
  const mgLat = { lng: lng + dLng, lat: lat + dLat };
  // 近似反算: gcj = wgs + delta, 所以 wgs ≈ gcj - (gcj - wgs_of_gcj_center)
  // 更精确做法:用上述公式得到的 mgLat 作为"如果 wgs 是这个点,gcj 会偏到这里"
  // 反向 = 2*wgs - gcj 的近似:这里用标准做法
  return { lng: lng * 2 - mgLat.lng, lat: lat * 2 - mgLat.lat };
}

// ---------------- GPX 生成 ----------------
// coords 参数: 'wgs84'(默认,导入 Google Earth/奥维) | 'gcj02'(导入高德/Google Maps 中国版) | 'bd09'(百度)
function buildGPX(routeInfo, name, startTime, coords = "wgs84") {
  const { polyline, distance, duration } = routeInfo;
  const totalSecs = duration > 0 ? duration : (distance / 1000 / 30) * 3600;
  const startMs = startTime.getTime();

  let cumDist = 0;
  const pts = polyline.map((pt, i) => {
    if (i > 0) cumDist += haversineMeters(polyline[i - 1], pt);
    const t = totalSecs > 0 ? (cumDist / (distance || cumDist || 1)) * totalSecs : 0;
    const time = new Date(startMs + t * 1000);
    // 默认转换到 WGS-84,用于导入国际卫星图
    let { lng, lat } = { lng: pt[0], lat: pt[1] };
    if (coords === "wgs84") {
      const w = gcj02ToWgs84(pt[0], pt[1]);
      lng = w.lng;
      lat = w.lat;
    }
    return { lng, lat, time };
  });

  const esc = (s) =>
    String(s).replace(/[<>&'"]/g, (c) =>
      ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", '"': "&quot;" }[c])
    );

  const trkpts = pts
    .map(
      (p) =>
        `      <trkpt lat="${p.lat.toFixed(7)}" lon="${p.lng.toFixed(7)}">` +
        `<time>${p.time.toISOString()}</time>` +
        `</trkpt>`
    )
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<gpx version="1.1" creator="remotion-test export-gpx"
     xmlns="http://www.topografix.com/GPX/1/1"
     xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
     xsi:schemaLocation="http://www.topografix.com/GPX/1/1 http://www.topografix.com/GPX/1/1/gpx.xsd">
  <metadata>
    <name>${esc(name)}</name>
    <desc>坐标系=${coords.toUpperCase()} | 距离 ${Math.round(distance)}m | 预计 ${Math.round(totalSecs / 60)}min | ${pts.length} 个点</desc>
    <time>${startTime.toISOString()}</time>
  </metadata>
  <trk>
    <name>${esc(name)}</name>
    <trkseg>
${trkpts}
    </trkseg>
  </trk>
</gpx>
`;
}

// ---------------- 主流程 ----------------
async function main() {
  const opts = parseArgs();
  console.log(`[export-gpx] 起点: ${opts.from}`);
  console.log(`[export-gpx] 终点: ${opts.to}`);
  if (opts.waypoints) console.log(`[export-gpx] 途径: ${opts.waypoints}`);

  // 解析起点/终点
  const origin = await parsePoint(opts.from);
  const destination = await parsePoint(opts.to);
  console.log(`[export-gpx] 起点坐标: ${origin.lng},${origin.lat} (${origin.formatted})`);
  console.log(`[export-gpx] 终点坐标: ${destination.lng},${destination.lat} (${destination.formatted})`);

  // 途径点(支持分号分隔多个)
  let waypoints = [];
  if (opts.waypoints) {
    const parts = opts.waypoints.split(";").map((s) => s.trim()).filter(Boolean);
    for (const p of parts) {
      const w = await parsePoint(p);
      waypoints.push(w);
      console.log(`[export-gpx] 途径点: ${w.lng},${w.lat} (${w.formatted})`);
    }
  }

  // 拉路径
  const strategy = Number(opts.strategy) || 3;
  const routeInfo = await fetchDrivingRoute(origin, destination, waypoints, strategy);
  console.log(
    `[export-gpx] 路径获取成功: ${routeInfo.polyline.length} 个点, 距离 ${Math.round(
      routeInfo.distance
    )}m, 耗时 ${Math.round(routeInfo.duration / 60)}min`
  );

  // 生成 GPX
  const startTime = new Date();
  const gpx = buildGPX(routeInfo, opts.name, startTime, opts.coords);
  console.log(`[export-gpx] 输出坐标系: ${opts.coords.toUpperCase()}`);

  // 输出
  const outPath = opts.output
    ? resolve(projectRoot, opts.output)
    : resolve(projectRoot, "out", `route-${Date.now()}.gpx`);
  const outDir = resolve(outPath, "..");
  if (!existsSync(outDir)) mkdirSync(outDir, { recursive: true });
  writeFileSync(outPath, gpx, "utf8");
  console.log(`[export-gpx] GPX 已生成: ${outPath}`);
  console.log(`[export-gpx] 可导入: Strava / 两步路 / 六只脚 / Google Earth / GPX Viewer`);
}

main().catch((e) => {
  console.error("[export-gpx] 失败:", e.message);
  process.exit(1);
});
