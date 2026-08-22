import React from "react";
import { spring, useCurrentFrame, useVideoConfig, interpolate } from "remotion";
import { ROUTE_COORDS } from "./data";

// 迁徙地图：简化版，画两段路线
export const MigrationMap: React.FC<{
  startFrame: number;
  durationFrames: number;
}> = ({ startFrame, durationFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const opacity = interpolate(
    frame,
    [startFrame, startFrame + 20, startFrame + durationFrames - 20, startFrame + durationFrames],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // 两段路线，依次生长
  const m1Progress = spring({
    frame: frame - startFrame - 15,
    fps,
    config: { damping: 200, stiffness: 60 },
    durationInFrames: 60,
  });
  const m2Progress = spring({
    frame: frame - startFrame - 90,
    fps,
    config: { damping: 200, stiffness: 60 },
    durationInFrames: 60,
  });

  const W = 1920;
  const H = 1080;

  // 画路径函数：取路线点数组+进度，返回 path d
  const buildPath = (pts: typeof ROUTE_COORDS.m1, p: number) => {
    if (pts.length < 2) return "";
    const cut = Math.max(1, Math.floor(pts.length * p));
    let d = `M ${pts[0].x * W} ${pts[0].y * H}`;
    for (let i = 1; i < cut; i++) {
      d += ` L ${pts[i].x * W} ${pts[i].y * H}`;
    }
    // 最后一段按进度插值
    if (cut < pts.length) {
      const a = pts[cut - 1];
      const b = pts[cut];
      const t = pts.length * p - (cut - 1);
      const x = (a.x + (b.x - a.x) * t) * W;
      const y = (a.y + (b.y - a.y) * t) * H;
      d += ` L ${x} ${y}`;
    }
    return d;
  };

  return (
    <div style={{ position: "absolute", inset: 0, opacity }}>
      <svg
        style={{ position: "absolute", left: 0, top: 0, width: W, height: H }}
      >
        {/* 背景：简化中国南部轮廓 */}
        <rect width={W} height={H} fill="rgba(245,230,200,0.3)" />
        {/* 路线1：江西龍南→廣東連平 */}
        <path
          d={buildPath(ROUTE_COORDS.m1, m1Progress)}
          stroke="#8b2500"
          strokeWidth={5}
          fill="none"
          strokeDasharray="8 6"
        />
        {/* 路线2：廣東連平→廣西鵬化 */}
        <path
          d={buildPath(ROUTE_COORDS.m2, m2Progress)}
          stroke="#8b0000"
          strokeWidth={6}
          fill="none"
          strokeDasharray="8 6"
        />
        {/* 端点标记 */}
        {ROUTE_COORDS.m1.map((p, i) => (
          <circle
            key={`m1-${i}`}
            cx={p.x * W}
            cy={p.y * H}
            r={10}
            fill="#8b2500"
            opacity={m1Progress > i / 3 ? 1 : 0}
          />
        ))}
        {ROUTE_COORDS.m2.map((p, i) => (
          <circle
            key={`m2-${i}`}
            cx={p.x * W}
            cy={p.y * H}
            r={12}
            fill="#8b0000"
            opacity={m2Progress > i / 3 ? 1 : 0}
          />
        ))}
      </svg>
      {/* 地点标签 */}
      {[
        { p: ROUTE_COORDS.m1[0], label: "江西龍南", mig: 0 },
        { p: ROUTE_COORDS.m1[2], label: "廣東連平", mig: 0 },
        { p: ROUTE_COORDS.m2[2], label: "廣西鵬化", mig: 1 },
      ].map((item, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: item.p.x * W - 60,
            top: item.p.y * H - 50,
            opacity:
              (item.mig === 0 ? m1Progress : m2Progress) > 0.3 ? 1 : 0,
            fontFamily: '"KaiTi","楷体",serif',
            fontSize: 24,
            color: "#5c3317",
            fontWeight: 700,
            textShadow: "0 0 6px rgba(255,255,255,0.8)",
          }}
        >
          {item.label}
        </div>
      ))}
    </div>
  );
};

