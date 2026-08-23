/**
 * @module projects/YiXueTutorial/palm-branches/PalmBranches
 * @description 十二地支掌科普动画。七段分镜:
 *              钩子→掌图介绍(12地支逐个出现)→六冲→六合→三刑→六害→收尾。
 *              时间轴按 public/Audio/12支地掌.mp3 实测配音对齐(见 ./config)。
 *              本组件只负责画面(Visual);音频/字幕由项目架构统一挂载:
 *              {renderConfig.includeAudio && <AudioLayer />}
 *              {renderConfig.includeSubtitles && <SubtitleLayer />}
 * @props renderConfig
 * @deps ../../../theme, ../../../components, ../../../lib, ../../../data, ./audio, ./subtitles, ./config
 */
import React, { useState } from "react";
import {
  AbsoluteFill,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
  Solid,
} from "remotion";
import {
  BG_COLOR,
  TEXT_DARK,
  TEXT_LIGHT,
  WUXING_COLORS,
} from "../../../theme/colors";
import { FONT_FAMILY } from "../../../theme/typography";
import { getLayout } from "../../../theme/layouts";
import { BRANCHES } from "../../../data/branches";
import { PALM_POINTS } from "../../../data/palm-positions";
import {
  RELATION_COLORS,
  RELATION_FULL_NAMES,
  RELATION_SUBTITLES,
  CHONGS,
  COMBINATIONS,
  PUNISHMENTS,
  HARMONSIES,
  type RelationEntry,
  type RelationType,
} from "../../../data/palm-relations";
import type { RenderConfig } from "../../../types/render";
import { AudioLayer } from "./audio/AudioLayer";
import { SubtitleLayer } from "./subtitles/SubtitleLayer";
import {
  LAYOUT,
  TIMING,
  NODE_STARTS,
  CHONG_STARTS,
  HE_STARTS,
  XING_STARTS,
  HAI_STARTS,
  TOTAL_FRAMES,
} from "./config";

// ============== 子组件:节点圆点(地支标注) ==============
type NodeProps = {
  x: number;
  y: number;
  branchName: string;
  wuxingColor: string;
  opacity: number;
  scale: number;
  radius: number;
  fontSize: number;
  isHighlighted: boolean;
  highlightColor: string;
  onPointerDown?: (e: React.PointerEvent<SVGGElement>) => void;
};
const PalmNode: React.FC<NodeProps> = ({
  x,
  y,
  branchName,
  opacity,
  scale,
  fontSize,
  isHighlighted,
  highlightColor,
  onPointerDown,
}) => {
  return (
    <g
      transform={`translate(${x} ${y}) scale(${scale})`}
      opacity={opacity}
      fontFamily={FONT_FAMILY}
      onPointerDown={onPointerDown}
      pointerEvents={onPointerDown ? "all" : "none"}
      style={{
        cursor: onPointerDown ? "grab" : "default",
        touchAction: "none",
      }}
    >
      {/* 极简地支字标：不画圆点，只保留字体 */}
      <text
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={fontSize}
        fontWeight={700}
        fill={isHighlighted ? highlightColor : TEXT_DARK}
        stroke="none"
      >
        {branchName}
      </text>
    </g>
  );
};

// ============== 子组件:关系连线 ==============
type LineProps = {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color: string;
  opacity: number;
  dashed?: boolean;
  strokeWidth?: number;
};
const RelationLine: React.FC<LineProps> = ({
  x1,
  y1,
  x2,
  y2,
  color,
  opacity,
  dashed,
  strokeWidth = 3,
}) => {
  return (
    <line
      x1={x1}
      y1={y1}
      x2={x2}
      y2={y2}
      stroke={color}
      strokeWidth={strokeWidth}
      strokeDasharray={dashed ? "8 6" : undefined}
      strokeLinecap="round"
      opacity={opacity}
    />
  );
};

// ============== 主组件 ==============
export const PalmBranches: React.FC<{
  renderConfig: RenderConfig;
  includeAudio?: boolean;
  includeSubtitles?: boolean;
  exportSubtitleFile?: boolean;
  calibration?: boolean;
}> = ({
  renderConfig,
  includeAudio,
  includeSubtitles,
  calibration = false,
}) => {
  const effectiveRenderConfig: RenderConfig = {
    ...renderConfig,
    includeAudio: includeAudio ?? renderConfig.includeAudio,
    includeSubtitles: includeSubtitles ?? renderConfig.includeSubtitles,
  };
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const [points, setPoints] = useState(PALM_POINTS);
  const [dragIndex, setDragIndex] = useState<number | null>(null);

  const L = getLayout(LAYOUT, width, height);

  // 掌图区域(图片在画面中的绝对像素位置)
  const imgX = L.palmImgLeft;
  const imgY = L.palmImgTop;
  const imgW = L.palmImgWidth;
  const imgH = L.palmImgHeight;

  // 地支节点像素坐标(归一化 → 像素)
  const nodePixel = (i: number) => {
    const p = points[i];
    return { x: imgX + p.x * imgW, y: imgY + p.y * imgH };
  };

  const updatePoint = (e: React.PointerEvent<HTMLElement>) => {
    if (!calibration || dragIndex === null) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(1, (e.clientX - rect.left - imgX) / imgW));
    const y = Math.max(0, Math.min(1, (e.clientY - rect.top - imgY) / imgH));
    setPoints((prev) =>
      prev.map((p, i) => (i === dragIndex ? { ...p, x, y } : p)),
    );
  };

  const {
    V1_E,
    V2_S,
    V2_E,
    V3_S,
    V3_E,
    V4_S,
    V4_E,
    V5_S,
    V5_E,
    V6_S,
    V6_E,
    V7_S,
    V7_E,
  } = TIMING;

  // ---------- V1: 钩子段(标题淡入) ----------
  const titleOpacity = interpolate(frame, [0, 15], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const titleScale = interpolate(frame, [0, 15], [0.92, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  // V2 开始标题上移缩小(V1_E 与 V2_S 相等,故淡出区间不跨越 V2_S)
  const titleY = interpolate(frame, [V1_E - 5, V1_E + 20], [0, L.titleY], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const titleMoveScale = interpolate(frame, [V1_E - 5, V1_E + 20], [1, 0.5], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const titleMoveOpacity = interpolate(
    frame,
    [V1_E - 15, V1_E - 3, V1_E],
    [1, 0.3, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const titleShow = frame < V7_S;

  // ---------- V2: 12 节点逐个淡入 ----------
  const nodeFadeDur = 12;
  const getNodeOpacity = (i: number) =>
    interpolate(frame, [NODE_STARTS[i], NODE_STARTS[i] + nodeFadeDur], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
  const getNodeScale = (i: number) =>
    interpolate(
      frame,
      [NODE_STARTS[i], NODE_STARTS[i] + nodeFadeDur],
      [0.5, 1],
      {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      },
    );

  // ---------- 关系段:当前激活的关系类型与索引 ----------
  // V3=冲, V4=合, V5=刑, V6=害
  const getActiveRelation = (): {
    type: RelationType | null;
    index: number; // 当前组在该类型下的索引
  } => {
    if (frame >= V3_S && frame < V3_E) {
      const idx = CHONG_STARTS.findIndex((s, i) => {
        const next = CHONG_STARTS[i + 1] ?? V3_E;
        return frame >= s && frame < next;
      });
      return { type: "冲", index: Math.max(0, idx) };
    }
    if (frame >= V4_S && frame < V4_E) {
      const idx = HE_STARTS.findIndex((s, i) => {
        const next = HE_STARTS[i + 1] ?? V4_E;
        return frame >= s && frame < next;
      });
      return { type: "合", index: Math.max(0, idx) };
    }
    if (frame >= V5_S && frame < V5_E) {
      const idx = XING_STARTS.findIndex((s, i) => {
        const next = XING_STARTS[i + 1] ?? V5_E;
        return frame >= s && frame < next;
      });
      return { type: "刑", index: Math.max(0, idx) };
    }
    if (frame >= V6_S && frame < V6_E) {
      const idx = HAI_STARTS.findIndex((s, i) => {
        const next = HAI_STARTS[i + 1] ?? V6_E;
        return frame >= s && frame < next;
      });
      return { type: "害", index: Math.max(0, idx) };
    }
    return { type: null, index: -1 };
  };

  const activeRel = getActiveRelation();

  const getEntries = (type: RelationType): RelationEntry[] => {
    switch (type) {
      case "冲":
        return CHONGS;
      case "合":
        return COMBINATIONS;
      case "刑":
        return PUNISHMENTS;
      case "害":
        return HARMONSIES;
    }
  };

  // 当前激活关系条目(用于连线与节点高亮)
  const activeEntry: RelationEntry | null =
    activeRel.type && activeRel.index >= 0
      ? (getEntries(activeRel.type)[activeRel.index] ?? null)
      : null;

  // 关系连线组(V3-V6 段持续显示当前激活关系,前一条淡出)
  const getLineOpacity = (type: RelationType, idx: number): number => {
    if (activeRel.type !== type) return 0;
    if (idx !== activeRel.index) return 0;
    // 当前条目淡入
    const start = (
      {
        冲: CHONG_STARTS,
        合: HE_STARTS,
        刑: XING_STARTS,
        害: HAI_STARTS,
      } as const
    )[type][idx];
    return interpolate(frame, [start, start + 8], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
  };

  // 节点是否被当前关系高亮
  const isNodeHighlighted = (i: number): boolean => {
    if (!activeEntry) return false;
    return activeEntry.branches.includes(BRANCHES[i].name);
  };

  // 当前关系标签(底部)
  const relationLabelOpacity =
    activeRel.type && activeRel.index >= 0
      ? interpolate(frame, [V3_S, V3_S + 15], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 0;

  // ---------- V7: 收尾 ----------
  const footerOpacity = interpolate(frame, [V7_S + 10, V7_S + 30], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const globalOpacity = interpolate(frame, [V7_E - 30, V7_E], [1, 0.96], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // ---------- 阶段标识 ----------
  const getStageText = () => {
    if (frame < V2_S) return "壹 · 钩子";
    if (frame < V3_S) return "贰 · 列支";
    if (frame < V4_S) return "叁 · 六冲";
    if (frame < V5_S) return "肆 · 六合";
    if (frame < V6_S) return "伍 · 三刑";
    if (frame < V7_S) return "陆 · 六害";
    return "柒 · 收束";
  };

  // ---------- 掌图底图淡入 ----------
  const palmImgOpacity = interpolate(frame, [V1_E - 10, V1_E + 20], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <>
      <AbsoluteFill
        style={{
          backgroundColor: BG_COLOR,
          opacity: globalOpacity,
        }}
      >
        {/* ============ 原始线稿底图：保持原图比例，不填色 ============ */}
        <Img
          src={staticFile("img/shouzhang.jpg")}
          style={{
            position: "absolute",
            left: imgX,
            top: imgY,
            width: imgW,
            height: imgH,
            objectFit: "contain",
            opacity: palmImgOpacity,
            pointerEvents: "none",
            translate: "13.7px 14.9px",
            scale: 1.031,
          }}
        />
        {/* ============ SVG 透明叠加层(节点+连线) ============ */}
        <svg
          viewBox={`0 0 ${width} ${height}`}
          width={width}
          height={height}
          style={{ position: "absolute", top: 0, left: 0 }}
          pointerEvents={calibration ? "all" : "none"}
          onPointerMove={updatePoint}
          onPointerUp={() => setDragIndex(null)}
          onPointerLeave={() => setDragIndex(null)}
        >
          {/* 关系连线(在节点下方) */}
          {activeRel.type &&
            getEntries(activeRel.type).map((entry, idx) => {
              const op = getLineOpacity(activeRel.type!, idx);
              if (op <= 0) return null;
              const color = RELATION_COLORS[activeRel.type!];
              const points = entry.branches.map((name) => {
                const i = BRANCHES.findIndex((b) => b.name === name);
                return nodePixel(i);
              });
              // 2 点连线;3+ 点用折线(依次连)
              return points
                .slice(1)
                .map((p, k) => (
                  <RelationLine
                    key={`rel-${activeRel.type}-${idx}-${k}`}
                    x1={points[k].x}
                    y1={points[k].y}
                    x2={p.x}
                    y2={p.y}
                    color={color}
                    opacity={op}
                    dashed={activeRel.type === "害"}
                  />
                ));
            })}

          {/* 12 地支节点 */}
          {BRANCHES.map((b, i) => {
            const pos = nodePixel(i);
            const highlighted = isNodeHighlighted(i);
            return (
              <PalmNode
                key={b.name}
                x={pos.x}
                y={pos.y}
                branchName={b.name}
                wuxingColor={WUXING_COLORS[b.wuxing]}
                opacity={calibration ? 1 : getNodeOpacity(i)}
                scale={calibration ? 1 : getNodeScale(i)}
                radius={L.nodeRadius}
                fontSize={L.nodeFontSize}
                isHighlighted={highlighted}
                highlightColor={
                  activeEntry ? RELATION_COLORS[activeEntry.type] : "#000"
                }
                onPointerDown={
                  calibration
                    ? (e) => {
                        e.stopPropagation();
                        e.preventDefault();
                        e.currentTarget.setPointerCapture(e.pointerId);
                        setDragIndex(i);
                      }
                    : undefined
                }
              />
            );
          })}
        </svg>
        {calibration && (
          <div
            style={{
              position: "absolute",
              top: 16,
              right: 16,
              zIndex: 10,
              padding: 12,
              background: "rgba(255,255,255,.94)",
              color: "#111",
              fontFamily: "monospace",
              fontSize: 12,
              whiteSpace: "pre",
              pointerEvents: "none",
            }}
          >
            {points
              .map((p) => `${p.name}: x ${p.x.toFixed(4)}, y ${p.y.toFixed(4)}`)
              .join("\n")}
          </div>
        )}
        {calibration && (
          <div
            style={{
              position: "absolute",
              inset: 0,
              zIndex: 20,
              pointerEvents: "none",
            }}
            onPointerMove={updatePoint}
            onPointerUp={() => setDragIndex(null)}
          >
            {points.map((p, i) => {
              const pos = nodePixel(i);
              return (
                <div
                  key={`drag-${p.name}`}
                  onPointerDown={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    e.currentTarget.setPointerCapture(e.pointerId);
                    setDragIndex(i);
                  }}
                  style={{
                    position: "absolute",
                    left: pos.x,
                    top: pos.y,
                    width: L.nodeRadius * 2 + 18,
                    height: L.nodeRadius * 2 + 18,
                    transform: "translate(-50%, -50%)",
                    borderRadius: "50%",
                    cursor: "grab",
                    pointerEvents: "auto",
                    background: "transparent",
                  }}
                />
              );
            })}
          </div>
        )}
        {/* ============ 标题层 ============ */}
        {titleShow && (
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
                letterSpacing: 12,
                marginBottom: 28,
              }}
            >
              十二地支掌
            </div>
            <div
              style={{
                fontSize: L.subTitleFontSize,
                fontWeight: 400,
                color: TEXT_LIGHT,
                letterSpacing: 6,
              }}
            >
              一掌在手,地支尽览
            </div>
          </div>
        )}
        {/* ============ 阶段标识(左上角) ============ */}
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
        {/* ============ 当前关系标签(底部) ============ */}
        {activeRel.type && (
          <div
            style={{
              position: "absolute",
              bottom: L.relationLabelY,
              left: 0,
              right: 0,
              textAlign: "center",
              opacity: relationLabelOpacity,
            }}
          >
            <div
              style={{
                fontSize: L.relationLabelFontSize,
                fontWeight: 700,
                color: RELATION_COLORS[activeRel.type],
                letterSpacing: 8,
              }}
            >
              {RELATION_FULL_NAMES[activeRel.type]}
              {activeEntry?.note ? ` · ${activeEntry.note}` : ""}
            </div>
            <div
              style={{
                fontSize: L.relationNoteFontSize,
                color: TEXT_LIGHT,
                letterSpacing: 4,
                marginTop: 8,
              }}
            >
              {RELATION_SUBTITLES[activeRel.type]}
            </div>
          </div>
        )}
        {/* ============ 字幕层 ============ */}
        {effectiveRenderConfig.includeSubtitles && <SubtitleLayer />}
        {/* ============ 收尾小字(V7) ============ */}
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
            冲合刑害 · 尽在一掌
          </div>
          <div
            style={{
              fontSize: L.footerSubFontSize,
              color: TEXT_LIGHT,
              letterSpacing: 8,
              marginTop: 12,
            }}
          >
            掌图在心 · 地支不乱
          </div>
        </div>
        {/* ============ 音频层 ============ */}
        {effectiveRenderConfig.includeAudio && <AudioLayer />}
      </AbsoluteFill>
      <Solid
        width={1080}
        height={1920}
        color="gray"
        style={{
          position: "absolute",
        }}
        hidden
      />
      <Solid
        width={1080}
        height={1920}
        color="gray"
        style={{
          position: "absolute",
        }}
        hidden
      />
      <Solid
        width={1080}
        height={1920}
        color="gray"
        style={{
          position: "absolute",
        }}
        hidden
      />
      <Solid
        width={1080}
        height={1920}
        color="gray"
        style={{
          position: "absolute",
        }}
        hidden
      />
    </>
  );
};

export const palmBranchesDurationInFrames = TOTAL_FRAMES;
