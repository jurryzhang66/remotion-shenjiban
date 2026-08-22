/**
 * 下载高德卫星图瓦片并拼成单张大图
 * 用法: node scripts/fetch-satellite.mjs
 * 输出: src/satellite-bg.jpg
 *
 * 为什么:高德 staticmap API 的 maptype=satellite 实际返回矢量路网图,
 * 而高德公开的瓦片服务 webst0{1-4}.is.autonavi.com/appmaptile?style=6 才是真卫星影像。
 *
 * 高德瓦片 URL: https://webst0{1-4}.is.autonavi.com/appmaptile?style=6&x={x}&y={y}&z={z}
 * style=6 卫星图 / style=7 简图 / style=8 详图(含路网标注)
 * 瓦片大小 256x256,Web 墨卡托(EPSG:3857),与高德 staticmap 同坐标系
 */
import { writeFileSync, existsSync, mkdirSync, rmSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

const projectRoot = resolve(import.meta.dirname, "..");
const tileCacheDir = resolve(projectRoot, ".tile-cache");
const outPath = resolve(projectRoot, "src/satellite-bg.jpg");

// 路线 bbox(必须和 MapRoute 里的一致)
const routeData = JSON.parse(
  readFileSync(resolve(projectRoot, "src/route-data.json"), "utf8")
);
const polyline = routeData.polyline;
let minLng = Infinity, maxLng = -Infinity, minLat = Infinity, maxLat = -Infinity;
for (const [lng, lat] of polyline) {
  if (lng < minLng) minLng = lng;
  if (lng > maxLng) maxLng = lng;
  if (lat < minLat) minLat = lat;
  if (lat > maxLat) maxLat = lat;
}
// 留 30% 边距,避免路线贴边
const padLng = (maxLng - minLng) * 0.3;
const padLat = (maxLat - minLat) * 0.3;
const bbox = {
  minLng: minLng - padLng,
  maxLng: maxLng + padLng,
  minLat: minLat - padLat,
  maxLat: maxLat + padLat,
};
const centerLng = (bbox.minLng + bbox.maxLng) / 2;
const centerLat = (bbox.minLat + bbox.maxLat) / 2;

// 目标输出图尺寸(1920x1080 的 2x 高清)
const OUT_W = 1920;
const OUT_H = 1080;

// 选合适的 zoom:让 bbox 跨度刚好填满画面
function calcZoom() {
  const cosLat = Math.cos((centerLat * Math.PI) / 180);
  const lngSpanM = (bbox.maxLng - bbox.minLng) * 111319.9 * cosLat;
  const latSpanM = (bbox.maxLat - bbox.minLat) * 111319.9;
  const desiredMpx = Math.max(lngSpanM / OUT_W, latSpanM / OUT_H);
  const z = Math.log2((156543.03 * cosLat) / desiredMpx);
  // 高德瓦片 zoom 范围 [1, 19],这里限到 17 保证清晰度又不过多
  return Math.max(3, Math.min(17, Math.round(z)));
}

// 经纬度 -> 瓦片 x/y(墨卡托)
// 参考: https://wiki.openstreetmap.org/wiki/Slippy_map_tilenames
function lon2tile(lon, zoom) {
  return Math.floor(((lon + 180) / 360) * Math.pow(2, zoom));
}
function lat2tile(lat, zoom) {
  const latRad = (lat * Math.PI) / 180;
  return Math.floor(
    ((1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2) *
      Math.pow(2, zoom)
  );
}
function tile2lon(x, zoom) {
  return (x / Math.pow(2, zoom)) * 360 - 180;
}
function tile2lat(y, zoom) {
  const n = Math.PI - (2 * Math.PI * y) / Math.pow(2, zoom);
  return (180 / Math.PI) * Math.atan(0.5 * (Math.exp(n) - Math.exp(-n)));
}

const zoom = calcZoom();
console.log(`[fetch-satellite] zoom=${zoom}, bbox=(${bbox.minLng.toFixed(4)},${bbox.minLat.toFixed(4)})-(${bbox.maxLng.toFixed(4)},${bbox.maxLat.toFixed(4)})`);

const xMin = lon2tile(bbox.minLng, zoom);
const xMax = lon2tile(bbox.maxLng, zoom);
const yMin = lat2tile(bbox.maxLat, zoom); // lat 大对应 y 小
const yMax = lat2tile(bbox.minLat, zoom);
const tileCols = xMax - xMin + 1;
const tileRows = yMax - yMin + 1;
const totalTiles = tileCols * tileRows;
console.log(`[fetch-satellite] 需下载 ${tileCols}x${tileRows} = ${totalTiles} 张瓦片(每张 256x256)`);

if (totalTiles > 100) {
  console.error(`[fetch-satellite] 瓦片数 ${totalTiles} 过多(>100),请降低 zoom 或缩小 bbox`);
  process.exit(1);
}

// 清理旧缓存
if (existsSync(tileCacheDir)) rmSync(tileCacheDir, { recursive: true, force: true });
mkdirSync(tileCacheDir, { recursive: true });

async function downloadTile(x, y, attempt = 0) {
  // 高德瓦片有 4 个子域负载均衡,轮询使用
  const sub = ["01", "02", "03", "04"][(x + y) % 4];
  const url = `https://webst${sub}.is.autonavi.com/appmaptile?style=6&x=${x}&y=${y}&z=${zoom}`;
  const fp = resolve(tileCacheDir, `${x}_${y}.jpg`);
  try {
    const resp = await fetch(url, { signal: AbortSignal.timeout(15000) });
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    const buf = Buffer.from(await resp.arrayBuffer());
    if (buf.length < 1000) throw new Error(`瓦片过小 ${buf.length}B`);
    writeFileSync(fp, buf);
    return fp;
  } catch (e) {
    if (attempt < 2) {
      await new Promise((r) => setTimeout(r, 500 * (attempt + 1)));
      return downloadTile(x, y, attempt + 1);
    }
    throw new Error(`瓦片下载失败 (${x},${y}) ${e.message}`);
  }
}

console.log("[fetch-satellite] 开始下载瓦片...");
let downloaded = 0;
for (let y = yMin; y <= yMax; y++) {
  for (let x = xMin; x <= xMax; x++) {
    try {
      await downloadTile(x, y);
      downloaded++;
      if (downloaded % 5 === 0 || downloaded === totalTiles) {
        console.log(`  ${downloaded}/${totalTiles}`);
      }
      // 简单防限速
      await new Promise((r) => setTimeout(r, 100));
    } catch (e) {
      console.error(`瓦片 (${x},${y}) 下载失败: ${e.message}`);
    }
  }
}

console.log(`[fetch-satellite] 瓦片下载完成,开始拼接...`);

// 拼接成大图:生成一张拼接后的 PNG(用 sharp 库处理,但为避免依赖,这里生成一个 HTML 引导用户手动拼接)
// 更简单:直接用 ImageMagick 或者 sharp 拼接
// 这里检测 sharp 是否可用
let sharp;
try {
  sharp = (await import("sharp")).default;
} catch {
  console.warn("[fetch-satellite] 未安装 sharp,跳过自动拼接。");
  console.warn("  瓦片已下载到 .tile-cache/,你可以手动拼接或安装 sharp:");
  console.warn("    npm i -D sharp");
  console.warn("  然后重新运行本脚本。");
  process.exit(0);
}

const tileSize = 256;
const composedW = tileCols * tileSize;
const composedH = tileRows * tileSize;

// 拼接:用 sharp composite
const composites = [];
for (let i = 0; i < tileRows; i++) {
  for (let j = 0; j < tileCols; j++) {
    const x = xMin + j;
    const y = yMin + i;
    const fp = resolve(tileCacheDir, `${x}_${y}.jpg`);
    if (!existsSync(fp)) continue;
    composites.push({
      input: fp,
      left: j * tileSize,
      top: i * tileSize,
    });
  }
}

// 创建透明底,叠加瓦片
const baseImage = sharp({
  create: {
    width: composedW,
    height: composedH,
    channels: 3,
    background: { r: 0, g: 0, b: 0 },
  },
});

await baseImage.composite(composites).jpeg({ quality: 85 }).toFile(outPath);

console.log(`[fetch-satellite] 拼接完成: ${outPath}`);
console.log(`[fetch-satellite] 大小: ${composedW}x${composedH} (zoom=${zoom})`);
console.log(`[fetch-satellite] 现在可以在 MapRoute.tsx 里改用本地卫星底图了`);

// 写一个元数据 JSON,供 MapRoute 读取
const metaPath = resolve(projectRoot, "src/satellite-meta.json");
writeFileSync(
  metaPath,
  JSON.stringify({
    zoom,
    xMin,
    xMax,
    yMin,
    yMax,
    tileCols,
    tileRows,
    bboxMinLng: tile2lon(xMin, zoom),
    bboxMaxLng: tile2lon(xMax + 1, zoom),
    bboxMinLat: tile2lat(yMax + 1, zoom),
    bboxMaxLat: tile2lat(yMin, zoom),
    imageWidth: composedW,
    imageHeight: composedH,
  }, null, 2)
);
console.log(`[fetch-satellite] 元数据写入 ${metaPath}`);
