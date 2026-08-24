/**
 * @module projects/YiXueTutorial/twelve-branches/TwelveEarthlyBranches
 * @description 十二地支科普动画（SVG 圆环版）。五段分镜：
 *              标题→节点逐个淡入→五行分组原地闪烁+属性注释→圆环自转+时辰标注→收尾定格。
 *              时间轴按 public/十二地支.mp3 实测配音对齐（见 ./config）。
 *              本组件只负责画面（Visual）；音频/字幕由项目架构统一挂载：
 *              {renderConfig.includeAudio && <AudioLayer />}
 *              {renderConfig.includeSubtitles && <SubtitleLayer />}
 * @props renderConfig
 * @deps ../../../theme, ../../../components, ../../../animations, ../../../lib, ../../../data/branches, ./audio, ./subtitles
 */
import React from "react";
import {
  AbsoluteFill,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  BG_COLOR,
  TEXT_DARK,
  TEXT_LIGHT,
  wuxingOnLight,
} from "../../../theme/colors";
import { FONT_FAMILY } from "../../../theme/typography";
import { getLayout } from "../../../theme/layouts";
import {
  BRANCHES,
  getBranchPosition,
  type BranchInfo,
} from "../../../data/branches";
import { BranchNode } from "../../../components/shape/BranchNode";
import type { RenderConfig } from "../../../types/render";
import { AudioLayer } from "./audio/AudioLayer";
import { SubtitleLayer } from "./subtitles/SubtitleLayer";
import { flash3 } from "../../../animations/flash";
import {
  LAYOUT,
  TIMING,
  NODE_STARTS,
  GROUP_STARTS,
  TOTAL_FRAMES,
} from "./config";
import { WUXING_GROUPS } from "./data";
import { useAssetState, isAssetOn } from "../../../lib/useAssetState";

// ============== 子组件：标注层(时辰/月份/生肖) ==============
type AnnotationProps = {
  x: number;
  y: number;
  branch: BranchInfo;
  opacity: number;
  counterRotation: number; // 反向旋转角(度)，保持文字正立
  fontSize: number;
};
const AnnotationLabel: React.FC<AnnotationProps> = ({
  x,
  y,
  branch,
  opacity,
  counterRotation,
  fontSize,
}) => {
  return (
    <g
      transform={`translate(${x}, ${y}) rotate(${counterRotation})`}
      opacity={opacity}
      fontFamily={FONT_FAMILY}
    >
      {/* 半透明底块，提升在节点/连线上的可读性 */}
      <circle cx={0} cy={0} r={fontSize * 1.8} fill="#FFFBF5" opacity={0.85} />
      <text
        x={0}
        y={0}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={fontSize}
        fontWeight={500}
        fill={TEXT_DARK}
      >
        {`${branch.hour} · ${branch.month} · `}
        <tspan fill={wuxingOnLight(branch.wuxing)} fontWeight={700}>
          {branch.zodiac}
        </tspan>
      </text>
    </g>
  );
};

// ============== 子组件：五行属性注释(挂在节点内侧) ==============
type WuxingLabelProps = {
  x: number;
  y: number;
  wuxing: BranchInfo["wuxing"];
  opacity: number;
  counterRotation: number;
  fontSize: number;
};
const WuxingLabel: React.FC<WuxingLabelProps> = ({
  x,
  y,
  wuxing,
  opacity,
  counterRotation,
  fontSize,
}) => {
  return (
    <g
      transform={`translate(${x}, ${y}) rotate(${counterRotation})`}
      opacity={opacity}
      fontFamily={FONT_FAMILY}
    >
      {/* 白底圆片，提升可读性 */}
      <circle cx={0} cy={0} r={fontSize * 1.05} fill="#FFFFFF" opacity={0.92} />
      <text
        x={0}
        y={0}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={fontSize}
        fontWeight={700}
        fill={wuxingOnLight(wuxing)}
      >
        {wuxing}
      </text>
    </g>
  );
};

// ============== 主组件 ==============
export const TwelveEarthlyBranches: React.FC<{
  renderConfig: RenderConfig;
}> = ({ renderConfig }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  // ---------- 横竖屏自适应 ----------
  const L = getLayout(LAYOUT, width, height);
  const cx = width / 2;
  const cy = height / 2 + L.cyOffset;

  // ---------- 节点位置预计算 ----------
  const positions = BRANCHES.map((_, i) =>
    getBranchPosition(i, cx, cy, L.RING_RADIUS),
  );

  const { V1_E, V2_S, V2_E, V3_S, V4_S, V4_E, V5_S, V5_E } = TIMING;

  // ---------- 素材状态（删除/隐藏，预览与导出一致） ----------
  const assetState = useAssetState("TwelveBranches");
  const show = (id: string) => isAssetOn(assetState, id);

  // ---------- V1: 标题淡入 ----------
  const titleOpacity = interpolate(frame, [0, 24], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const titleScale = interpolate(frame, [0, 24], [0.92, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  // V2 开始标题上移缩小(让出圆环空间)
  const titleY = interpolate(frame, [V1_E - 5, V1_E + 20], [0, L.titleYEnd], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const titleMoveScale = interpolate(frame, [V1_E - 5, V1_E + 20], [1, 0.5], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const titleMoveOpacity = interpolate(
    frame,
    [V1_E - 5, V1_E + 20, V2_S, V2_S + 15],
    [1, 0.75, 0.75, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const titleShow = frame < V5_S; // 收尾段标题隐藏

  // ---------- V2: 12 节点逐个淡入（对齐 NODE_STARTS） ----------
  const nodeFadeDur = 15;
  const getNodeOpacity = (i: number) =>
    interpolate(frame, [NODE_STARTS[i], NODE_STARTS[i] + nodeFadeDur], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
  const getNodeBaseScale = (i: number) =>
    interpolate(
      frame,
      [NODE_STARTS[i], NODE_STARTS[i] + nodeFadeDur],
      [0.5, 1],
      {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      },
    );

  // ---------- V3: 五行分组归属(原地闪烁 + 属性注释) ----------
  // 每组：节点不放大/不位移，只发光环"闪 3 下"，随后该组节点旁淡入五行属性注释并保持
  const FLASH_COUNT = 3;
  const getGroupFlash = (g: number) =>
    flash3(frame, GROUP_STARTS[g], FLASH_COUNT);
  const getWuxingLabelOpacity = (g: number) => {
    const start = GROUP_STARTS[g];
    const labelStart = start + FLASH_COUNT * 14 - 8 - 2; // 42-8-2 = 32 帧处开始淡入
    return interpolate(frame, [labelStart, labelStart + 12], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
  };

  // 节点 i 属于哪个组(0-4)
  const groupOf = (i: number): number => {
    for (let g = 0; g < WUXING_GROUPS.length; g++) {
      if (WUXING_GROUPS[g].indices.includes(i)) return g;
    }
    return -1;
  };

  const getNodeGlow = (i: number) => getGroupFlash(groupOf(i));

  // ---------- V4: 圆环自转 + 标注浮现 ----------
  const rotAngle = interpolate(frame, [V4_S, V4_E], [0, 120], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const annotationOpacity = interpolate(frame, [V4_S, V4_S + 30], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // ---------- V5: 收尾 ----------
  const footerOpacity = interpolate(frame, [V5_S + 15, V5_S + 45], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const globalOpacity = interpolate(frame, [V5_E - 30, V5_E], [1, 0.96], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // ---------- 阶段标识(左上角) ----------
  const getStageText = () => {
    if (frame < V2_S) return "壹 · 开篇";
    if (frame < V3_S) return "贰 · 列支";
    if (frame < V4_S) return "叁 · 归类";
    if (frame < V5_S) return "肆 · 对应";
    return "伍 · 收束";
  };

  // ---------- 圆环底淡入 ----------
  const ringOpacity = interpolate(frame, [V2_S, V2_S + 30], [0, 0.35], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: BG_COLOR,
        opacity: globalOpacity,
        scale: 1.001,
      }}
    >
      {/* ============ SVG 圆环层(节点+连接+标注,整体可旋转) ============ */}
      <svg
        viewBox={`0 0 ${width} ${height}`}
        width={width}
        height={height}
        style={{ position: "absolute", top: 0, left: 0 }}
      >
        <g transform={`rotate(${rotAngle} ${cx} ${cy})`}>
          {/* 圆环底(淡虚线,表示十二支循环) */}
          <circle
            cx={cx}
            cy={cy}
            r={L.RING_RADIUS}
            fill="none"
            stroke={TEXT_LIGHT}
            strokeWidth={1}
            strokeDasharray="4 6"
            opacity={ringOpacity}
          />

          {/* 十二节点 */}
          {show("nodes") &&
            BRANCHES.map((b, i) => (
              <BranchNode
                key={b.name}
                branch={b}
                x={positions[i].x}
                y={positions[i].y}
                opacity={getNodeOpacity(i)}
                scale={getNodeBaseScale(i)}
                glow={getNodeGlow(i)}
                nodeRadius={L.NODE_RADIUS}
                variant="plain"
              />
            ))}

          {/* 五行属性注释层(段3 闪烁后淡入,挂在节点内侧) */}
          {show("wuxing-labels") &&
            BRANCHES.map((b, i) => {
              const g = groupOf(i);
              const dx = positions[i].x - cx;
              const dy = positions[i].y - cy;
              const len = Math.sqrt(dx * dx + dy * dy) || 1;
              const innerDist =
                L.NODE_RADIUS + Math.round(L.NODE_RADIUS * 0.8) * 1.05 + 6;
              const wx = positions[i].x - (dx / len) * innerDist;
              const wy = positions[i].y - (dy / len) * innerDist;
              return (
                <WuxingLabel
                  key={`wx-${b.name}`}
                  x={wx}
                  y={wy}
                  wuxing={b.wuxing}
                  opacity={getWuxingLabelOpacity(g)}
                  counterRotation={-rotAngle}
                  fontSize={Math.round(L.NODE_RADIUS * 0.8)}
                />
              );
            })}

          {/* 标注层(时辰/月份/生肖) —— 跟随圆环旋转,文字反向旋转保持正立 */}
          {show("annotations") &&
            BRANCHES.map((b, i) => {
              const dx = positions[i].x - cx;
              const dy = positions[i].y - cy;
              const len = Math.sqrt(dx * dx + dy * dy) || 1;
              const labelDist = L.NODE_RADIUS + (width >= height ? 38 : 70);
              const lx = positions[i].x + (dx / len) * labelDist;
              const ly = positions[i].y + (dy / len) * labelDist;
              return (
                <AnnotationLabel
                  key={`ann-${b.name}`}
                  x={lx}
                  y={ly}
                  branch={b}
                  opacity={annotationOpacity}
                  counterRotation={-rotAngle}
                  fontSize={L.annotationFontSize}
                />
              );
            })}
        </g>
      </svg>
      {/* ============ 标题层 ============ */}
      {show("title") && titleShow && (
        <div
          style={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: `translate(-50%, calc(-50% + ${titleY}px)) scale(${titleScale * titleMoveScale})`,
            opacity: titleOpacity * titleMoveOpacity,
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
            周易基础·十二地支
          </div>
          <div
            style={{
              fontSize: L.subTitleFontSize,
              fontWeight: 400,
              color: TEXT_LIGHT,
              letterSpacing: L.subTitleLetterSpacing,
            }}
          >
            十二支·十二月·十二时辰·十二生肖
          </div>
        </div>
      )}
      {/* ============ 阶段标识(左上角) ============ */}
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
          {getStageText()}
        </div>
      )}
      {/* ============ 字幕层（项目架构统一挂载，导出配置控制） ============ */}
      {renderConfig.includeSubtitles && <SubtitleLayer />}
      {/* ============ 底部收尾小字(V5) ============ */}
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
            天干定质 · 地支定时
          </div>
          <div
            style={{
              fontSize: L.footerSubFontSize,
              color: TEXT_LIGHT,
              letterSpacing: 8,
              marginTop: 12,
            }}
          >
            时空流转 万象归宗
          </div>
        </div>
      )}
      {/* ============ 音频层（项目架构统一挂载，导出配置控制） ============ */}
      {show("audio") && renderConfig.includeAudio && <AudioLayer />}
    </AbsoluteFill>
  );
};

export const twelveBranchesDurationInFrames = TOTAL_FRAMES;
