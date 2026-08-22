import {
  AbsoluteFill,
  Img,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
  Easing,
  Sequence,
} from "remotion";
import routeData from "./route-data.json";
import satelliteMeta from "./satellite-meta.json";
import satelliteBg from "./satellite-bg.jpg";

// 荧光蓝色系
const NEON_BLUE = "#00e5ff";
const NEON_BLUE_SOFT = "#4dd0e1";
const NEON_BLUE_GLOW = "rgba(0, 229, 255, 0.55)";
const GRID = "#1e2a44";
const GRID_SOFT = "#142038";
const BG = "#060b18";
const WAYPOINT_DOT = "#00e5ff";

type Pt = [number, number]; // lng, lat
const polyline: Pt[] = (routeData.polyline as [number, number][]).map(
  ([lng, lat]) => [lng, lat] as Pt,
);
const waypoints = routeData.waypoints as {
  name: string;
  lng: number;
  lat: number;
}[];

// 高德 Web 服务 Key(从 .env 读取,Remotion 会自动加载 .env)
const AMAP_KEY =
  (typeof process !== "undefined" && process.env?.AMAP_SERVER_KEY) || "";

// 路线 bbox 中心 + 自动 zoom
let minLng = Infinity,
  maxLng = -Infinity,
  minLat = Infinity,
  maxLat = -Infinity;
for (const [lng, lat] of polyline) {
  if (lng < minLng) minLng = lng;
  if (lng > maxLng) maxLng = lng;
  if (lat < minLat) minLat = lat;
  if (lat > maxLat) maxLat = lat;
}
const centerLng = (minLng + maxLng) / 2;
const centerLat = (minLat + maxLat) / 2;
const spanLng = Math.max(maxLng - minLng, 1e-6);
const spanLat = Math.max(maxLat - minLat, 1e-6);

// 计算合适的 zoom:让路线在画面里占 70%(留边距)
// 高德 zoom 范围 [3,18],这里目标:画面宽度对应真实距离 = 路线跨度 / 0.7
// 公式:1 度经度 ≈ 111319.9 * cos(lat) m
// m/px = 156543.03 * cos(lat) / 2^zoom
function calcFitZoom(
  spanLngDeg: number,
  spanLatDeg: number,
  lat: number,
  width: number,
  height: number,
  fillRatio = 0.7,
): number {
  const cosLat = Math.cos((lat * Math.PI) / 180);
  const lngSpanM = spanLngDeg * 111319.9 * cosLat;
  const latSpanM = spanLatDeg * 111319.9;
  // 期望 m/px:取经度方向和纬度方向更严格的那个
  const desiredMpx = Math.max(
    lngSpanM / (width * fillRatio),
    latSpanM / (height * fillRatio),
  );
  // m/px = 156543.03 * cosLat / 2^zoom  →  zoom = log2(156543.03 * cosLat / desiredMpx)
  const zoom = Math.log2((156543.03 * cosLat) / desiredMpx);
  return Math.max(3, Math.min(18, Math.round(zoom)));
}

// 静态地图配置(主图 + 一张大覆盖图用于镜头跟随)
const MAP_SIZE_W = 1024; // 高德静态地图最大 1024
const MAP_SIZE_H = 1024;
const MAP_SCALE = 2; // 实际像素 = 2048x2048
const FIT_ZOOM = calcFitZoom(spanLng, spanLat, centerLat, 1920, 1080, 0.7);
// 大覆盖图:zoom 低一档,镜头跟随时有边缘空间
const WIDE_ZOOM = Math.max(3, FIT_ZOOM - 2);

// 墨卡托投影:把 [lng,lat] 投到画面像素
// 中心 = (centerLng, centerLat),zoom 决定 m/px
function mercatorProject(
  pts: Pt[],
  width: number,
  height: number,
  zoom: number,
  cLng: number,
  cLat: number,
  offsetX = 0,
  offsetY = 0,
): { x: number; y: number }[] {
  const cosLat = Math.cos((cLat * Math.PI) / 180);
  const mPerPx = (156543.03 * cosLat) / Math.pow(2, zoom);
  const pxPerLng = (111319.9 * cosLat) / mPerPx;
  const pxPerLat = 111319.9 / mPerPx;
  return pts.map(([lng, lat]) => ({
    x: width / 2 + offsetX + (lng - cLng) * pxPerLng,
    y: height / 2 + offsetY - (lat - cLat) * pxPerLat,
  }));
}

function cumulativeLen(pts: { x: number; y: number }[]): number[] {
  const arr: number[] = [0];
  for (let i = 1; i < pts.length; i++) {
    const dx = pts[i].x - pts[i - 1].x;
    const dy = pts[i].y - pts[i - 1].y;
    arr.push(arr[i - 1] + Math.sqrt(dx * dx + dy * dy));
  }
  return arr;
}

function pointAtLen(
  pts: { x: number; y: number }[],
  cum: number[],
  len: number,
): { x: number; y: number } {
  const total = cum[cum.length - 1];
  if (len <= 0) return { ...pts[0] };
  if (len >= total) return { ...pts[pts.length - 1] };
  let lo = 0;
  let hi = cum.length - 1;
  while (lo < hi - 1) {
    const mid = (lo + hi) >> 1;
    if (cum[mid] <= len) lo = mid;
    else hi = mid;
  }
  const segLen = cum[hi] - cum[lo] || 1;
  const t = (len - cum[lo]) / segLen;
  return {
    x: pts[lo].x + (pts[hi].x - pts[lo].x) * t,
    y: pts[lo].y + (pts[hi].y - pts[lo].y) * t,
  };
}

// 构造高德静态地图 URL(作为备用,实际使用本地卫星底图)
// maptype: roadmap(默认普通图) | satellite(卫星图) | hybrid(卫星图+路网标注)
function buildStaticMapUrl(
  cLng: number,
  cLat: number,
  zoom: number,
  key: string,
  maptype: "roadmap" | "satellite" | "hybrid" = "satellite",
): string {
  if (!key) return "";
  const loc = `${cLng.toFixed(6)},${cLat.toFixed(6)}`;
  return `https://restapi.amap.com/v3/staticmap?location=${loc}&zoom=${zoom}&size=${MAP_SIZE_W}*${MAP_SIZE_H}&scale=${MAP_SCALE}&maptype=${maptype}&key=${key}`;
}

// 经纬度 -> 本地卫星底图像素坐标
// 卫星图 bbox(瓦片范围对应的世界坐标)
const SAT_BBOX = {
  minLng: satelliteMeta.bboxMinLng,
  maxLng: satelliteMeta.bboxMaxLng,
  minLat: satelliteMeta.bboxMinLat,
  maxLat: satelliteMeta.bboxMaxLat,
};
const SAT_IMG_W = satelliteMeta.imageWidth;
const SAT_IMG_H = satelliteMeta.imageHeight;

function lngLatToSatPixel(lng: number, lat: number) {
  const x =
    ((lng - SAT_BBOX.minLng) / (SAT_BBOX.maxLng - SAT_BBOX.minLng)) * SAT_IMG_W;
  const y =
    ((SAT_BBOX.maxLat - lat) / (SAT_BBOX.maxLat - SAT_BBOX.minLat)) * SAT_IMG_H;
  return { x, y };
}

// ------------- 子组件:本地卫星底图 -------------
const StaticMapLayer: React.FC<{
  width: number;
  height: number;
  translateX: number;
  translateY: number;
  scale: number;
  opacity: number;
}> = ({ width, height, translateX, translateY, scale, opacity }) => {
  // 用 object-fit:cover 让卫星图填满画面,然后跟随镜头做 transform
  return (
    <AbsoluteFill style={{ opacity }}>
      <img
        src={satelliteBg}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: `translate(${translateX}px, ${translateY}px) scale(${scale})`,
          transformOrigin: "center center",
          filter: "contrast(1.08) saturate(1.05)",
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(180deg, rgba(6,11,24,0.15) 0%, rgba(6,11,24,0.35) 100%)",
          mixBlendMode: "multiply",
        }}
      />
    </AbsoluteFill>
  );
};

// ------------- 主组件 -------------
export const MapRoute: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height, durationInFrames } = useVideoConfig();

  // 动画时间分布:0~92% 生长,92%~100% 结尾停留
  const growEndFrame = Math.floor(durationInFrames * 0.92);
  const progress01 = interpolate(frame, [0, growEndFrame], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.42, 0, 0.58, 1),
  });

  // 投影:用本地卫星底图的像素坐标系
  // 把卫星底图按 object-fit:cover 撑满画面,路线用同一坐标系
  // 计算 cover 模式下的实际显示尺寸和偏移
  const imgAspect = SAT_IMG_W / SAT_IMG_H;
  const screenAspect = width / height;
  let coverScale: number;
  if (imgAspect > screenAspect) {
    // 图片更宽,高度撑满,宽度溢出
    coverScale = height / SAT_IMG_H;
  } else {
    coverScale = width / SAT_IMG_W;
  }
  // coverScale 后的卫星图实际尺寸
  const coverW = SAT_IMG_W * coverScale;
  const coverH = SAT_IMG_H * coverScale;
  // object-fit:cover 时图片居中,所以左上角偏移:
  const coverOffsetX = (width - coverW) / 2;
  const coverOffsetY = (height - coverH) / 2;

  // 经纬度 -> 卫星图像素 -> 屏幕(cover 模式下)
  function projectToScreen(lng: number, lat: number) {
    const { x: px, y: py } = lngLatToSatPixel(lng, lat);
    return {
      x: coverOffsetX + px * coverScale,
      y: coverOffsetY + py * coverScale,
    };
  }

  const projected = polyline.map(([lng, lat]) => projectToScreen(lng, lat));
  const cum = cumulativeLen(projected);
  const total = cum[cum.length - 1] || 1;
  const curLen = progress01 * total;
  const headP = pointAtLen(projected, cum, curLen);

  // 镜头跟随:让头部光点居中,但限制平移量在地图范围内(避免露白)
  const maxShiftX = (width * 0.15) | 0;
  const maxShiftY = (height * 0.15) | 0;
  const targetShiftX = width / 2 - headP.x;
  const targetShiftY = height / 2 - headP.y;
  const camX = Math.max(-maxShiftX, Math.min(maxShiftX, targetShiftX));
  const camY = Math.max(-maxShiftY, Math.min(maxShiftY, targetShiftY));

  // 镜头缩放:从近景 → 远景 → 近景
  const camScale = interpolate(progress01, [0, 0.5, 1], [1.25, 1.0, 1.15], {
    easing: Easing.bezier(0.42, 0, 0.58, 1),
  });

  // waypoint 投影
  const waypointProjected = waypoints.map((w) => {
    return { name: w.name, p: projectToScreen(w.lng, w.lat) };
  });

  // 每个 waypoint 的到达进度
  function findProgressAt(x: number, y: number) {
    let best = 0;
    let bestD = Infinity;
    for (let i = 0; i < projected.length; i++) {
      const dx = projected[i].x - x;
      const dy = projected[i].y - y;
      const d = dx * dx + dy * dy;
      if (d < bestD) {
        bestD = d;
        best = cum[i] / total;
      }
    }
    return best;
  }
  const waypointProgress = waypointProjected.map((w) =>
    findProgressAt(w.p.x, w.p.y),
  );

  function toPath(pts: { x: number; y: number }[]) {
    return (
      "M " + pts.map((p) => `${p.x.toFixed(2)} ${p.y.toFixed(2)}`).join(" L ")
    );
  }

  const wpSprings = waypointProgress.map((wp) =>
    spring({
      frame: frame - Math.floor(wp * growEndFrame),
      fps,
      config: { damping: 14, stiffness: 100 },
    }),
  );

  const headPulse = interpolate(
    frame % Math.floor(fps * 0.8),
    [0, Math.floor(fps * 0.8)],
    [1, 1.6],
    { easing: Easing.inOut(Easing.sin) },
  );

  const fade = interpolate(
    frame,
    [durationInFrames - 20, durationInFrames],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  const progressPct = Math.round(progress01 * 100);

  return (
    <AbsoluteFill style={{ backgroundColor: BG }}>
      {/* 本地卫星底图,跟镜头一起 transform */}
      <StaticMapLayer
        width={width}
        height={height}
        translateX={camX}
        translateY={camY}
        scale={camScale}
        opacity={fade}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          opacity: fade,
        }}
      >
        <svg width={width} height={height}>
          <defs>
            <filter id="neonGlow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="4" result="b1" />
              <feGaussianBlur stdDeviation="10" result="b2" />
              <feMerge>
                <feMergeNode in="b2" />
                <feMergeNode in="b1" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <filter id="softGlow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="2" />
            </filter>
          </defs>

          {/* 摄像机:translate + scale group */}
          <g
            transform={`translate(${camX.toFixed(2)}, ${camY.toFixed(2)}) scale(${camScale.toFixed(
              3,
            )})`}
            style={{ transformOrigin: "center center" }}
          >
            {/* 灰色底迹 */}
            <path
              d={toPath(projected)}
              fill="none"
              stroke="rgba(77, 208, 225, 0.2)"
              strokeWidth={3}
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* 荧光生长路线 */}
            <path
              d={toPath(projected)}
              fill="none"
              stroke={NEON_BLUE_SOFT}
              strokeWidth={6}
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray={total}
              strokeDashoffset={total - curLen}
              filter="url(#neonGlow)"
              opacity={0.85}
            />
            <path
              d={toPath(projected)}
              fill="none"
              stroke="#ffffff"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray={total}
              strokeDashoffset={total - curLen}
              opacity={0.9}
            />

            {/* waypoint 标记点 */}
            {waypointProjected.map((wp, i) => {
              const reached = wpSprings[i];
              const outer = 14 * reached;
              return (
                <g key={i}>
                  <circle
                    cx={wp.p.x}
                    cy={wp.p.y}
                    r={outer * 1.6}
                    fill="none"
                    stroke={WAYPOINT_DOT}
                    strokeWidth={2}
                    opacity={0.35 * reached}
                  />
                  <circle
                    cx={wp.p.x}
                    cy={wp.p.y}
                    r={outer}
                    fill={WAYPOINT_DOT}
                    opacity={0.18 * reached}
                    filter="url(#softGlow)"
                  />
                  <circle
                    cx={wp.p.x}
                    cy={wp.p.y}
                    r={6 + 2 * reached}
                    fill="#fff"
                    opacity={reached}
                  />
                </g>
              );
            })}

            {/* 头部光点 */}
            {progress01 > 0.001 && progress01 < 1 + 1e-6 ? (
              <g>
                <circle
                  cx={headP.x}
                  cy={headP.y}
                  r={18 * headPulse}
                  fill="none"
                  stroke={NEON_BLUE}
                  strokeWidth={2}
                  opacity={0.6}
                />
                <circle
                  cx={headP.x}
                  cy={headP.y}
                  r={10}
                  fill={NEON_BLUE}
                  filter="url(#neonGlow)"
                />
                <circle cx={headP.x} cy={headP.y} r={4} fill="#ffffff" />
              </g>
            ) : null}
          </g>
        </svg>

        {/* 标签层(跟随镜头但不缩放,贴在屏幕坐标) */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            pointerEvents: "none",
            fontFamily:
              "'Microsoft YaHei','PingFang SC','Source Han Sans CN',sans-serif",
          }}
        >
          {waypointProjected.map((wp, i) => {
            const reached = wpSprings[i];
            // 标签跟随镜头平移,但不受 scale 影响
            const sx = wp.p.x + camX;
            const sy = wp.p.y + camY;
            const leftSide = i % 2 === 0;
            const isFirst = i === 0;
            const isLast = i === waypoints.length - 1;
            return (
              <div
                key={i}
                style={{
                  position: "absolute",
                  left: 0,
                  top: 0,
                  transform: `translate(${sx + (leftSide ? -20 : 20)}px, ${
                    sy + (isFirst ? 18 : isLast ? 18 : -34)
                  }px) scale(${reached})`,
                  transformOrigin: `${leftSide ? "right center" : "left center"} ${
                    isFirst ? "top" : "center"
                  }`,
                  opacity: reached,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    background:
                      "linear-gradient(90deg, rgba(0,229,255,0.18), rgba(12,26,54,0.85))",
                    border: `1px solid ${NEON_BLUE_GLOW}`,
                    borderRadius: 6,
                    padding: "6px 12px",
                    color: "#fff",
                    fontSize: 20,
                    fontWeight: 600,
                    letterSpacing: 2,
                    whiteSpace: "nowrap",
                    boxShadow: `0 0 18px ${NEON_BLUE_GLOW}`,
                    backdropFilter: "blur(4px)",
                  }}
                >
                  <span
                    style={{
                      color: NEON_BLUE,
                      fontSize: 14,
                      fontWeight: 400,
                    }}
                  >
                    ●
                  </span>
                  <span>{wp.name}</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* 左下角进度 HUD */}
        <div
          style={{
            position: "absolute",
            left: 28,
            bottom: 24,
            color: "#a9b8d1",
            fontFamily:
              "'JetBrains Mono','Microsoft YaHei',monospace,sans-serif",
            fontSize: 18,
            letterSpacing: 1,
          }}
        >
          <div style={{ color: NEON_BLUE, fontWeight: 600, marginBottom: 6 }}>
            ◉ ROUTE TRACKING
          </div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "100px 1fr",
              gap: "4px 12px",
              opacity: 0.9,
            }}
          >
            <span style={{ color: "#5c6f96" }}>进度</span>
            <span style={{ color: "#fff" }}>{progressPct}%</span>
            <span style={{ color: "#5c6f96" }}>起点</span>
            <span>{waypoints[0].name}</span>
            <span style={{ color: "#5c6f96" }}>当前</span>
            <span style={{ color: NEON_BLUE_SOFT }}>
              {(() => {
                const idx = waypointProgress.findIndex(
                  (w) => progress01 < w + 1e-6,
                );
                const realIdx =
                  idx === -1
                    ? waypoints.length - 1
                    : Math.max(0, idx === 0 ? 0 : idx - 1);
                return waypoints[realIdx].name;
              })()}
            </span>
            <span style={{ color: "#5c6f96" }}>终点</span>
            <span>{waypoints[waypoints.length - 1].name}</span>
          </div>
        </div>

        {/* 顶部标题 */}
        <Sequence
          from={0}
          durationInFrames={60}
          style={{
            transformOrigin: interpolate(frame, [0], ["50% 50%"], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
          }}
        >
          <div
            style={{
              position: "absolute",
              top: 28,
              left: "50%",
              transform: "translateX(-50%)",
              color: "#e6f3ff",
              fontFamily: "'Microsoft YaHei','PingFang SC',sans-serif",
              fontSize: 34,
              fontWeight: 700,
              letterSpacing: 8,
              padding: "10px 34px",
              borderBottom: `2px solid ${NEON_BLUE}`,
              textShadow: `0 0 18px ${NEON_BLUE_GLOW}`,
              opacity: interpolate(frame, [0, 15, 40, 60], [0, 1, 1, 0], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              }),
            }}
          >
            追踪路线 · 成都
          </div>
        </Sequence>

        {/* 终点总结 */}
        {progress01 >= 0.98 ? (
          <div
            style={{
              position: "absolute",
              right: 28,
              bottom: 24,
              padding: "14px 20px",
              borderRadius: 8,
              background: "rgba(6,11,24,0.7)",
              border: `1px solid ${NEON_BLUE_GLOW}`,
              color: "#fff",
              fontFamily: "'Microsoft YaHei','PingFang SC',sans-serif",
              fontSize: 18,
              letterSpacing: 2,
              boxShadow: `0 0 22px ${NEON_BLUE_GLOW}`,
              opacity: interpolate(progress01, [0.97, 1], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              }),
            }}
          >
            <div style={{ color: NEON_BLUE, fontSize: 14, marginBottom: 4 }}>
              ✓ 已抵达终点
            </div>
            <div style={{ fontWeight: 700 }}>
              {waypoints[waypoints.length - 1].name}
            </div>
          </div>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};
