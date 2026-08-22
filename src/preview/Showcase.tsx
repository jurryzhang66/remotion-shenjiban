/**
 * @module preview/Showcase
 * @description 共享组件陈列页：把 components/ 下所有可复用组件平铺展示，
 *              在 Remotion Studio 里选 Showcase 即可逐个看效果。
 *              新增共享组件时，在此加一个"展位"。
 * @deps ../../components, ../../theme, ../../animations, ../../data/branches
 */
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { BG_COLOR, TEXT_DARK, TEXT_LIGHT, WUXING_COLORS } from "../theme/colors";
import { FONT_FAMILY } from "../theme/typography";
import { Subtitle } from "../components/Subtitle";
import { BranchNode } from "../components/BranchNode";
import { AreaChart } from "../components/shape/AreaChart";
import { BarChart } from "../components/shape/BarChart";
import { DonutChart } from "../components/shape/DonutChart";
import { CountdownTimer } from "../components/text/CountdownTimer";
import { MatrixRain } from "../components/text/MatrixRain";
import { NotificationPop } from "../components/shape/NotificationPop";
import { BRANCHES } from "../data/branches";
import { flash3 } from "../animations/flash";
import { sec } from "../lib/time";

const CARD = {
  background: "#FFFFFF",
  borderRadius: 12,
  border: "1px solid rgba(0,0,0,0.08)",
  padding: "16px 20px",
} as const;

const SectionTitle: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div
    style={{
      fontSize: 22,
      fontWeight: 700,
      color: TEXT_DARK,
      letterSpacing: 4,
      marginBottom: 12,
    }}
  >
    {children}
  </div>
);

export const Showcase: React.FC = () => {
  const frame = useCurrentFrame();

  // 字幕演示：8 秒内切换 3 段文案
  const subText =
    frame < sec(3) ? "第一条字幕：天乙贵人" : frame < sec(6) ? "第二条字幕：水不润无根草" : "第三条字幕：十二地支";
  const subOpacity = Math.min(1, frame / 15);

  // 闪烁演示：取"牛"节点，用 flash3 驱动
  const glowDemo = flash3(frame, sec(1), 3);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: BG_COLOR,
        fontFamily: FONT_FAMILY,
        padding: 60,
      }}
    >
      <div style={{ fontSize: 40, fontWeight: 700, color: TEXT_DARK, letterSpacing: 8, marginBottom: 8 }}>
        共享组件陈列页
      </div>
      <div style={{ fontSize: 20, color: TEXT_LIGHT, marginBottom: 40 }}>
        新增共享组件时在此加一个展位；每个组件展示不同 props / 动画状态
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 30 }}>
        {/* ── 展位1：Subtitle 字幕组件 ── */}
        <div style={{ ...CARD, width: 560, position: "relative" }}>
          <SectionTitle>① Subtitle（字幕条）</SectionTitle>
          <div style={{ height: 90, position: "relative" }}>
            <Subtitle text={subText} opacity={subOpacity} fontSize={26} top={30} />
          </div>
          <div style={{ fontSize: 16, color: TEXT_LIGHT }}>
            文案随时间切换，半透明白底 + 上下描边线
          </div>
        </div>

        {/* ── 展位2：BranchNode variant="plain" ── */}
        <div style={{ ...CARD, width: 560, position: "relative" }}>
          <SectionTitle>② BranchNode（地支节点 · plain）</SectionTitle>
          <div style={{ position: "relative", height: 150 }}>
            {BRANCHES.slice(0, 4).map((b, i) => (
              <svg key={b.name} width={90} height={90} style={{ position: "absolute", left: i * 100, top: 30 }}>
                <BranchNode
                  branch={b}
                  x={45}
                  y={45}
                  opacity={i === 2 ? 0.45 : 1}
                  scale={i === 1 ? 1.15 : 1}
                  glow={i === 3 ? glowDemo : 0}
                  nodeRadius={26}
                  variant="plain"
                />
              </svg>
            ))}
          </div>
          <div style={{ fontSize: 16, color: TEXT_LIGHT }}>
            含 常态/放大/降透明/发光 四种状态；最右节点在闪烁
          </div>
        </div>

        {/* ── 展位3：BranchNode variant="avatar" ── */}
        <div style={{ ...CARD, width: 560, position: "relative" }}>
          <SectionTitle>③ BranchNode（地支节点 · avatar）</SectionTitle>
          <div style={{ position: "relative", height: 150 }}>
            {BRANCHES.slice(4, 8).map((b, i) => (
              <svg key={b.name} width={90} height={90} style={{ position: "absolute", left: i * 100, top: 30 }}>
                <defs>
                  <clipPath id={`showcase-clip-${b.zodiac}`}>
                    <circle cx={45} cy={45} r={28} />
                  </clipPath>
                </defs>
                <BranchNode
                  branch={b}
                  x={45}
                  y={45}
                  opacity={1}
                  scale={1}
                  glow={i === 2 ? 0.8 : 0}
                  nodeRadius={26}
                  variant="avatar"
                  avatarSize={44}
                  clipId={`showcase-clip-${b.zodiac}`}
                />
              </svg>
            ))}
          </div>
          <div style={{ fontSize: 16, color: TEXT_LIGHT }}>
            生肖头像 + 汉字偏下；金色发光（天乙贵人风格）
          </div>
        </div>

        {/* ── 展位4：五行色板 ── */}
        <div style={{ ...CARD, width: 560 }}>
          <SectionTitle>④ 五行配色（theme/colors）</SectionTitle>
          <div style={{ display: "flex", gap: 14 }}>
            {(Object.keys(WUXING_COLORS) as (keyof typeof WUXING_COLORS)[]).map((k) => (
              <div key={k} style={{ textAlign: "center" }}>
                <div
                  style={{
                    width: 72,
                    height: 72,
                    borderRadius: "50%",
                    background: WUXING_COLORS[k],
                    border: "2px solid #fff",
                    boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
                  }}
                />
                <div style={{ fontSize: 18, marginTop: 8, color: TEXT_DARK, fontWeight: 600 }}>{k}</div>
                <div style={{ fontSize: 12, color: TEXT_LIGHT }}>{WUXING_COLORS[k]}</div>
              </div>
            ))}
          </div>
          <div style={{ fontSize: 16, color: TEXT_LIGHT, marginTop: 12 }}>
            全局唯一配色来源，改画风只动 theme/colors.ts
          </div>
        </div>

        {/* ── 展位5：AreaChart 面积图 ── */}
        <div style={{ ...CARD, width: 560 }}>
          <SectionTitle>⑤ AreaChart（面积图）</SectionTitle>
          <div style={{ position: "relative", height: 300, overflow: "hidden", borderRadius: 12 }}>
            <AreaChart
              data={[
                { label: "一月", value: 40 },
                { label: "二月", value: 80 },
                { label: "三月", value: 55 },
                { label: "四月", value: 95 },
              ]}
              title="月度流量"
              width={520}
              height={280}
              backgroundColor="rgba(0,0,0,0.2)"
            />
          </div>
          <div style={{ fontSize: 16, color: TEXT_LIGHT }}>
            左→右展开 + 数据点弹出，y 轴自动适配
          </div>
        </div>

        {/* ── 展位6：BarChart 柱状图 ── */}
        <div style={{ ...CARD, width: 560 }}>
          <SectionTitle>⑥ BarChart（柱状图）</SectionTitle>
          <div style={{ position: "relative", height: 300, overflow: "hidden", borderRadius: 12 }}>
            <BarChart
              data={[
                { label: "春", value: 50 },
                { label: "夏", value: 80 },
                { label: "秋", value: 35 },
                { label: "冬", value: 60 },
              ]}
              title="季度数据"
              subtitle="2026 示例"
              width={520}
              height={280}
              backgroundColor="rgba(0,0,0,0.2)"
            />
          </div>
          <div style={{ fontSize: 16, color: TEXT_LIGHT }}>
            柱子逐个生长 + 数值标签，多色循环
          </div>
        </div>

        {/* ── 展位7：DonutChart 环形图 ── */}
        <div style={{ ...CARD, width: 560 }}>
          <SectionTitle>⑦ DonutChart（环形图）</SectionTitle>
          <div style={{ position: "relative", height: 300, overflow: "hidden", borderRadius: 12 }}>
            <DonutChart
              segments={[
                { label: "已完成", value: 40 },
                { label: "进行中", value: 25 },
                { label: "待处理", value: 20 },
                { label: "剩余", value: 15 },
              ]}
              title="完成率"
              centerValue={78}
              centerLabel="总进度"
              width={520}
              height={280}
              backgroundColor="rgba(0,0,0,0.2)"
            />
          </div>
          <div style={{ fontSize: 16, color: TEXT_LIGHT }}>
            分段展开 + 中心数字滚动 + 图例渐显
          </div>
        </div>

        {/* ── 展位8：CountdownTimer 倒计时 ── */}
        <div style={{ ...CARD, width: 560 }}>
          <SectionTitle>⑧ CountdownTimer（倒计时）</SectionTitle>
          <div style={{ position: "relative", height: 160, overflow: "hidden", borderRadius: 12 }}>
            <CountdownTimer fontSize={120} />
          </div>
          <div style={{ fontSize: 16, color: TEXT_LIGHT }}>
            5→4→3→2→1→GO，最后一位渐变；文案/时长可配
          </div>
        </div>

        {/* ── 展位9：MatrixRain 矩阵雨 ── */}
        <div style={{ ...CARD, width: 560 }}>
          <SectionTitle>⑨ MatrixRain（矩阵雨）</SectionTitle>
          <div style={{ position: "relative", height: 220, overflow: "hidden", borderRadius: 12 }}>
            <MatrixRain fontSize={22} />
          </div>
          <div style={{ fontSize: 16, color: TEXT_LIGHT }}>
            字符下落背景效果，适配任意画布
          </div>
        </div>

        {/* ── 展位10：NotificationPop 通知弹窗 ── */}
        <div style={{ ...CARD, width: 560 }}>
          <SectionTitle>⑩ NotificationPop（通知弹窗）</SectionTitle>
          <div style={{ position: "relative", height: 300, overflow: "hidden", borderRadius: 12, backgroundColor: "#111827" }}>
            <NotificationPop
              heading="通知"
              notifications={[
                { title: "新消息", body: "有人回复了你", badge: "3" },
                { title: "渲染完成", body: "视频已导出", delay: 20 },
                { title: "新关注", body: "开始关注你", delay: 40 },
              ]}
            />
          </div>
          <div style={{ fontSize: 16, color: TEXT_LIGHT }}>
            卡片逐个从右滑入 + 角标，右对齐堆叠
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
