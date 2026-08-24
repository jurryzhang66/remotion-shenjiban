/**
 * @module projects/YiXueTutorial/wuxing/Wuxing
 * @description 五行生克演示动画（原 MyComposition）。五段分镜：
 *              标题→五行节点淡入→相生箭头→相克箭头→收尾。
 *              时间轴按 public/wuxin.mp3 实测配音对齐（见 ./config）。
 *              本组件只负责画面（Visual）；音频/字幕由项目架构统一挂载：
 *              {renderConfig.includeAudio && <AudioLayer />}
 *              {renderConfig.includeSubtitles && <SubtitleLayer />}
 * @props renderConfig
 * @deps ../../../theme, ../../../lib, ./config, ./data, ./audio, ./subtitles
 */
import React from "react";
import {
  AbsoluteFill,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
  Easing,
} from "remotion";
import {
  BG_COLOR,
  TEXT_DARK,
  TEXT_LIGHT,
  WUXING_COLORS,
  wuxingTextColor,
} from "../../../theme/colors";
import { FONT_FAMILY } from "../../../theme/typography";
import { getLayout } from "../../../theme/layouts";
import type { RenderConfig } from "../../../types/render";
import { AudioLayer } from "./audio/AudioLayer";
import { SubtitleLayer } from "./subtitles/SubtitleLayer";
import {
  LAYOUT,
  TIMING,
  NODE_STARTS,
  SHENG_STARTS,
  KE_STARTS,
  TOTAL_FRAMES,
} from "./config";
import {
  ELEMENTS,
  SHENG_PAIRS,
  SHENG_LABELS,
  KE_PAIRS,
  KE_LABELS,
} from "./data";
import { useAssetState, isAssetOn } from "../../../lib/useAssetState";

// ============== 子组件：单个五行圆节点 ==============
type NodeProps = {
  element: ElementInfo;
  x: number;
  y: number;
  opacity: number;
  scale: number;
  nodeRadius: number;
};
const WuXingNode: React.FC<NodeProps> = ({
  element,
  x,
  y,
  opacity,
  scale,
  nodeRadius,
}) => {
  return (
    <g
      transform={`translate(${x}, ${y}) scale(${scale})`}
      opacity={opacity}
      style={{ transformOrigin: "center" }}
      fontFamily={FONT_FAMILY}
    >
      {/* 外圈淡环 */}
      <circle
        cx={0}
        cy={0}
        r={nodeRadius + 8}
        fill="none"
        stroke={element.color}
        strokeWidth={1}
        opacity={0.3}
      />
      {/* 主圆 */}
      <circle
        cx={0}
        cy={0}
        r={nodeRadius}
        fill={element.color}
        opacity={0.92}
      />
      {/* 描边（金=白圆时改用深描边，保证在米白背景上可见） */}
      <circle
        cx={0}
        cy={0}
        r={nodeRadius}
        fill="none"
        stroke={element.wuxing === "金" ? "rgba(0,0,0,0.28)" : "#FFFFFF"}
        strokeWidth={2}
      />
      {/* 汉字 */}
      <text
        x={0}
        y={0}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={Math.round(nodeRadius * 1.22)}
        fontWeight={600}
        fill={wuxingTextColor(element.wuxing)}
      >
        {element.name}
      </text>
    </g>
  );
};

// ============== 子组件：箭头（单条，支持实线/虚线） ==============
type ArrowProps = {
  from: { x: number; y: number };
  to: { x: number; y: number };
  color: string;
  dashed: boolean;
  drawProgress: number;
  label?: string;
  labelOpacity?: number;
  nodeRadius: number;
};
const Arrow: React.FC<ArrowProps> = ({
  from,
  to,
  color,
  dashed,
  drawProgress,
  label,
  labelOpacity = 0,
  nodeRadius,
}) => {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const dist = Math.sqrt(dx * dx + dy * dy);
  const ux = dx / dist;
  const uy = dy / dist;
  const startOffset = nodeRadius + 6;
  const endOffset = nodeRadius + 12;
  const sx = from.x + ux * startOffset;
  const sy = from.y + uy * startOffset;
  const exFull = to.x - ux * endOffset;
  const eyFull = to.y - uy * endOffset;
  const ex = sx + (exFull - sx) * drawProgress;
  const ey = sy + (eyFull - sy) * drawProgress;

  const angle = Math.atan2(ey - sy, ex - sx);
  const arrowSize = Math.round(nodeRadius * 0.25);
  const ax1 = ex - arrowSize * Math.cos(angle - Math.PI / 6);
  const ay1 = ey - arrowSize * Math.sin(angle - Math.PI / 6);
  const ax2 = ex - arrowSize * Math.cos(angle + Math.PI / 6);
  const ay2 = ey - arrowSize * Math.sin(angle + Math.PI / 6);

  const midX = (sx + exFull) / 2;
  const midY = (sy + eyFull) / 2;
  const cx = (from.x + to.x) / 2;
  const cy = (from.y + to.y) / 2;
  const ox = midX - cx;
  const oy = midY - cy;
  const ol = Math.sqrt(ox * ox + oy * oy) || 1;
  const labelOut = Math.round(nodeRadius * 0.42);
  const labelX = midX + (ox / ol) * labelOut;
  const labelY = midY + (oy / ol) * labelOut;
  const labelPadW = Math.round(nodeRadius * 0.82);
  const labelPadH = Math.round(nodeRadius * 0.55);
  const labelFontSize = Math.round(nodeRadius * 0.42);

  return (
    <g fontFamily={FONT_FAMILY}>
      {/* 主线 */}
      <line
        x1={sx}
        y1={sy}
        x2={ex}
        y2={ey}
        stroke={color}
        strokeWidth={dashed ? 2.5 : 3}
        strokeLinecap="round"
        strokeDasharray={dashed ? "10 6" : undefined}
      />
      {/* 箭头头部 */}
      {drawProgress > 0.95 && (
        <polygon
          points={`${ex},${ey} ${ax1},${ay1} ${ax2},${ay2}`}
          fill={color}
        />
      )}
      {/* 标签 */}
      {label && labelOpacity > 0 && (
        <g opacity={labelOpacity}>
          <rect
            x={labelX - labelPadW}
            y={labelY - labelPadH}
            width={labelPadW * 2}
            height={labelPadH * 2}
            rx={4}
            fill="#FFFFFF"
            stroke={color}
            strokeWidth={1}
            opacity={0.96}
          />
          <text
            x={labelX}
            y={labelY}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize={labelFontSize}
            fontWeight={500}
            fill={
              color === WUXING_COLORS["金"] || color === WUXING_COLORS["土"]
                ? TEXT_DARK
                : color
            }
          >
            {label}
          </text>
        </g>
      )}
    </g>
  );
};

// ============== 主组件 ==============
export const Wuxing: React.FC<{
  renderConfig: RenderConfig;
}> = ({ renderConfig }) => {
  const frame = useCurrentFrame();
  const { width, height, durationInFrames } = useVideoConfig();

  // ---------- 横屏/竖屏自适应 ----------
  const L = getLayout(LAYOUT, width, height);
  const cx = width / 2;
  const cy = height / 2 + L.cyOffset;

  const { V1_S, V5_S } = TIMING;

  // ---------- 素材状态（删除/隐藏，预览与导出一致） ----------
  const assetState = useAssetState("MyComposition");
  const show = (id: string) => isAssetOn(assetState, id);

  // ---------- 标题动画 ----------
  const titleOpacity = interpolate(frame, [0, 8], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const titleScale = interpolate(
    frame,
    [0, 8, V1_S + 5, V1_S + 25],
    [0.9, 1, 1, 0.5],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    },
  );
  const titleY = interpolate(
    frame,
    [0, 8, V1_S + 5, V1_S + 25],
    [0, 0, 0, L.titleYEnd],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    },
  );
  const titleShow = frame >= 0 && frame < V5_S;

  // ---------- 五行节点淡入 ----------
  const nodeFadeDur = 30;
  const getNodeOpacity = (i: number) =>
    interpolate(frame, [NODE_STARTS[i], NODE_STARTS[i] + nodeFadeDur], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    });
  const getNodeScale = (i: number) =>
    interpolate(
      frame,
      [NODE_STARTS[i], NODE_STARTS[i] + nodeFadeDur],
      [0.6, 1],
      {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: Easing.out(Easing.cubic),
      },
    );

  // ---------- 相生箭头（实线） ----------
  const shengArrowDrawDur = 18;
  const getShengProgress = (i: number) =>
    interpolate(
      frame,
      [SHENG_STARTS[i], SHENG_STARTS[i] + shengArrowDrawDur],
      [0, 1],
      {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: Easing.out(Easing.cubic),
      },
    );
  const getShengLabelOpacity = (i: number) =>
    interpolate(
      frame,
      [
        SHENG_STARTS[i] + shengArrowDrawDur,
        SHENG_STARTS[i] + shengArrowDrawDur + 20,
      ],
      [0, 1],
      {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: Easing.out(Easing.cubic),
      },
    );

  // ---------- 相克箭头（虚线） ----------
  const keArrowDrawDur = 18;
  const getKeProgress = (i: number) =>
    interpolate(frame, [KE_STARTS[i], KE_STARTS[i] + keArrowDrawDur], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    });
  const getKeLabelOpacity = (i: number) =>
    interpolate(
      frame,
      [KE_STARTS[i] + keArrowDrawDur, KE_STARTS[i] + keArrowDrawDur + 20],
      [0, 1],
      {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: Easing.out(Easing.cubic),
      },
    );

  // ---------- 底部小字 ----------
  const footerOpacity = interpolate(frame, [V5_S, V5_S + 20], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  // ---------- 整体淡出 ----------
  const fadeStart = durationInFrames - 30;
  const globalOpacity = interpolate(
    frame,
    [fadeStart, durationInFrames],
    [1, 0],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    },
  );

  // ---------- 节点位置预计算 ----------
  const positions = ELEMENTS.map((_, i) => {
    const el = ELEMENTS[i];
    const rad = (el.angleDeg * Math.PI) / 180;
    return {
      x: cx + L.PENTAGON_RADIUS * Math.cos(rad),
      y: cy - L.PENTAGON_RADIUS * Math.sin(rad),
    };
  });

  const stageText =
    frame < TIMING.V3_S
      ? ""
      : frame < TIMING.V4_S
        ? "— 相生 —"
        : frame < V5_S
          ? "— 相生 · 相克 —"
          : "— 五行生克总图 —";

  return (
    <AbsoluteFill style={{ backgroundColor: BG_COLOR }} from={-30}>
      {/* 音频层（项目架构统一挂载，导出配置控制） */}
      {show("audio") && renderConfig.includeAudio && <AudioLayer />}
      {/* 主画面 */}
      <div
        style={{
          width: "100%",
          height: "100%",
          opacity: globalOpacity,
          fontFamily: FONT_FAMILY,
        }}
      >
        {/* 标题层 */}
        {show("title") && titleShow && (
          <div
            style={{
              position: "absolute",
              top: "50%",
              left: "50%",
              transform: `translate(-50%, calc(-50% + ${titleY}px)) scale(${titleScale})`,
              opacity: titleOpacity,
              textAlign: "center",
              width: "85%",
            }}
          >
            <div
              style={{
                fontSize: L.titleFontSize,
                fontWeight: 700,
                color: TEXT_DARK,
                letterSpacing: L.titleLetterSpacing,
                marginBottom: 28,
              }}
            >
              五行生克演示
            </div>
            <div
              style={{
                fontSize: L.subTitleFontSize,
                fontWeight: 400,
                color: TEXT_LIGHT,
                letterSpacing: L.subTitleLetterSpacing,
              }}
            >
              相生循环滋养 · 相克相互制衡
            </div>
          </div>
        )}

        {/* 五行图 SVG */}
        <svg
          width={width}
          height={height}
          style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
        >
          {/* 相生实线箭头 */}
          {SHENG_PAIRS.map(([a, b], i) => (
            <Arrow
              key={`sheng-${i}`}
              from={positions[a]}
              to={positions[b]}
              color={ELEMENTS[a].color}
              dashed={false}
              drawProgress={getShengProgress(i)}
              label={SHENG_LABELS[i]}
              labelOpacity={getShengLabelOpacity(i)}
              nodeRadius={L.NODE_RADIUS}
            />
          ))}
          {/* 相克虚线箭头 */}
          {show("ke-arrows") &&
            KE_PAIRS.map(([a, b], i) => (
              <Arrow
                key={`ke-${i}`}
                from={positions[a]}
                to={positions[b]}
                color={ELEMENTS[a].color}
                dashed={true}
                drawProgress={getKeProgress(i)}
                label={KE_LABELS[i]}
                labelOpacity={getKeLabelOpacity(i)}
                nodeRadius={L.NODE_RADIUS}
              />
            ))}
          {/* 五行节点 */}
          {show("nodes") &&
            ELEMENTS.map((el, i) => (
              <WuXingNode
                key={el.name}
                element={el}
                x={positions[i].x}
                y={positions[i].y}
                opacity={getNodeOpacity(i)}
                scale={getNodeScale(i)}
                nodeRadius={L.NODE_RADIUS}
              />
            ))}
        </svg>

        {/* 阶段标识（左上角） */}
        {show("stage-badge") && (
          <div
            style={{
              position: "absolute",
              top: L.stageTop,
              left: L.stageLeft,
              fontSize: L.stageFontSize,
              color: TEXT_LIGHT,
              letterSpacing: 4,
              opacity: 0.7,
            }}
          >
            {stageText}
          </div>
        )}

        {/* 字幕层（项目架构统一挂载，导出配置控制） */}
        {renderConfig.includeSubtitles && <SubtitleLayer />}

        {/* 底部小字 */}
        {show("footer") && (
          <div
            style={{
              position: "absolute",
              bottom: L.footerBottom,
              left: 0,
              right: 0,
              textAlign: "center",
              opacity: footerOpacity,
            }}
          >
            <div
              style={{
                fontSize: L.footerFontSize,
                color: TEXT_DARK,
                letterSpacing: L.footerLetterSpacing,
                fontWeight: 500,
              }}
            >
              木 · 火 · 土 · 金 · 水
            </div>
            <div
              style={{
                fontSize: L.footerSubFontSize,
                color: TEXT_LIGHT,
                letterSpacing: 8,
                marginTop: 12,
              }}
            >
              循 环 制 衡
            </div>
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};

export const wuxingDurationInFrames = TOTAL_FRAMES;
