import React from "react";
import { AbsoluteFill, Series, useCurrentFrame, interpolate } from "remotion";
import { TreeNode, NodeData } from "./TreeNode";
import { Subtitle } from "./Subtitle";
import { MigrationMap } from "./MigrationMap";
import { ZIBEI_SERIES, KEY_FIGURES, MINGWU_40ZI, TIMELINE } from "./data";

const W = 1920;
const H = 1080;

// 背景层：宣纸渐变
const Background: React.FC = () => (
  <AbsoluteFill
    style={{
      background: "linear-gradient(135deg,#f5e6c8 0%,#efe0c0 50%,#e8d5a8 100%)",
    }}
  />
);

// 主干节点序列：从一世到146世，用一列垂直延伸
const buildMainLine = (
  fromGen: number,
  toGen: number,
  startFrame: number,
  framesPerNode: number,
  isFast: boolean
): { node: NodeData; x: number; y: number; parentX?: number; parentY?: number; appearFrame: number }[] => {
  const result: { node: NodeData; x: number; y: number; parentX?: number; parentY?: number; appearFrame: number }[] = [];
  const baseX = W / 2;
  const topY = 180;
  const stepY = isFast ? 14 : 40;
  let prevX = baseX;
  let prevY = topY;
  for (let i = 0; i <= toGen - fromGen; i++) {
    const gen = fromGen + i;
    const entry = ZIBEI_SERIES.find((z) => z.世 === gen);
    if (!entry) continue;
    const y = topY + i * stepY;
    // 微小左右摆动，模拟吊线图自然感
    const wobble = Math.sin(i * 0.7) * (isFast ? 8 : 24);
    const x = baseX + wobble;
    const isKey = KEY_FIGURES[gen] !== undefined;
    result.push({
      node: {
        id: `G${gen}`,
        name: entry.名,
        gen,
        note: entry.备注,
        isKey,
        sub: KEY_FIGURES[gen]?.subtitle,
      },
      x,
      y,
      parentX: i === 0 ? undefined : prevX,
      parentY: i === 0 ? undefined : prevY,
      appearFrame: startFrame + i * framesPerNode,
    });
    prevX = x;
    prevY = y;
  }
  return result;
};

// 第一段：开篇一世青陽公
const OpeningScene: React.FC = () => {
  const data = buildMainLine(1, 1, 0, 0, false);
  return (
    <AbsoluteFill>
      {data.map((d, i) => (
        <TreeNode
          key={i}
          node={d.node}
          x={d.x}
          y={d.y}
          appearFrame={d.appearFrame}
        />
      ))}
      <Subtitle text="一世祖　青陽公　即張揮　張姓得姓始祖" startFrame={30} endFrame={150} />
    </AbsoluteFill>
  );
};

// 古代快进段：批量节点
const AncientScene: React.FC<{
  fromGen: number;
  toGen: number;
  startFrame: number;
  framesPerNode: number;
  subtitle?: string;
  subtitleStart?: number;
  subtitleEnd?: number;
  pauseAt?: { gen: number; frames: number }; // 在某一代停顿
}> = ({ fromGen, toGen, startFrame, framesPerNode, subtitle, subtitleStart, subtitleEnd, pauseAt }) => {
  let data = buildMainLine(fromGen, toGen, startFrame, framesPerNode, true);
  // 如有停顿：把该节点及之后所有节点延后
  if (pauseAt) {
    const idx = data.findIndex((d) => d.node.gen === pauseAt.gen);
    if (idx >= 0) {
      for (let j = idx; j < data.length; j++) {
        data[j].appearFrame += pauseAt.frames;
      }
    }
  }
  return (
    <AbsoluteFill>
      {data.map((d, i) => (
        <TreeNode
          key={i}
          node={d.node}
          x={d.x}
          y={d.y}
          parentX={d.parentX}
          parentY={d.parentY}
          appearFrame={d.appearFrame}
        />
      ))}
      {subtitle && subtitleStart !== undefined && subtitleEnd !== undefined && (
        <Subtitle text={subtitle} startFrame={subtitleStart} endFrame={subtitleEnd} />
      )}
    </AbsoluteFill>
  );
};

// 146世銘伍公 + 迁徙
const MingwuScene: React.FC = () => {
  const t = TIMELINE.mingwu;
  const data = buildMainLine(146, 146, t.start, 0, false);
  // 单独居中放大展示
  const node = data[0];
  return (
    <AbsoluteFill>
      <TreeNode
        node={{ ...node.node, isKey: true, sub: "南遷始祖" }}
        x={W / 2}
        y={300}
        appearFrame={t.start}
      />
      <MigrationMap startFrame={t.start + 60} durationFrames={t.end - t.start - 60} />
      <Subtitle text="第一百四十六世　銘伍公　由江西龍南遷廣東連平" startFrame={t.start + 30} endFrame={t.end} />
    </AbsoluteFill>
  );
};

// 40字字辈飞入
const Zibei40Scene: React.FC = () => {
  const frame = useCurrentFrame();
  const t = TIMELINE.zibei40;
  const cols = 8;
  const rows = 5;
  const cellW = 140;
  const cellH = 100;
  const gridW = cols * cellW;
  const gridH = rows * cellH;
  const startX = (W - gridW) / 2 + cellW / 2;
  const startY = (H - gridH) / 2 + cellH / 2;
  const perChar = (t.end - t.start) / MINGWU_40ZI.length;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: 120, left: 0, right: 0, textAlign: "center" }}>
        <div style={{
          fontSize: 36, fontWeight: 900, color: "#8b2500", letterSpacing: 8,
          fontFamily: '"KaiTi","楷体",serif',
        }}>銘伍公派下四十字字輩</div>
      </div>
      {MINGWU_40ZI.map((ch, i) => {
        const col = i % cols;
        const row = Math.floor(i / cols);
        const x = startX + col * cellW;
        const y = startY + row * cellH;
        const appear = t.start + Math.floor(i * perChar);
        const opacity = interpolate(
          frame,
          [appear, appear + 8],
          [0, 1],
          { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
        );
        const scale = interpolate(
          frame,
          [appear, appear + 10],
          [0.3, 1],
          { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
        );
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x - cellW / 2,
              top: y - cellH / 2,
              width: cellW - 8,
              height: cellH - 8,
              opacity,
              transform: `scale(${scale})`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: "rgba(255,250,235,0.95)",
              border: "2px solid #8b2500",
              borderRadius: 8,
              fontFamily: '"KaiTi","楷体",serif',
              fontSize: 44,
              fontWeight: 900,
              color: "#5c3317",
            }}
          >
            {ch}
          </div>
        );
      })}
      <Subtitle text="自一世青陽公起　現記錄至第一百六十四世" startFrame={t.end - 120} endFrame={t.end} />
    </AbsoluteFill>
  );
};

// 147-158世派下延伸
const BranchScene: React.FC = () => {
  const t = TIMELINE.branch1;
  const data = buildMainLine(147, 158, t.start, 30, false);
  return (
    <AbsoluteFill>
      {data.map((d, i) => (
        <TreeNode
          key={i}
          node={d.node}
          x={d.x}
          y={d.y}
          parentX={d.parentX}
          parentY={d.parentY}
          appearFrame={d.appearFrame}
        />
      ))}
      <Subtitle text="銘伍公派下字輩延伸　文懋鎮邦洪榮華家國泰德慶延" startFrame={t.start + 30} endFrame={t.end - 30} />
    </AbsoluteFill>
  );
};

// 159世欽迎+迁徙
const QinyingScene: React.FC = () => {
  const t = TIMELINE.qinying;
  return (
    <AbsoluteFill>
      {/* 三兄弟节点 */}
      {[
        { name: "欽遠", sub: "如資長子", x: W / 2 - 260 },
        { name: "欽運", sub: "如資三子", x: W / 2 },
        { name: "欽迎", sub: "如資次子", x: W / 2 + 260 },
      ].map((n, i) => (
        <TreeNode
          key={i}
          node={{
            id: `q${i}`,
            name: n.name,
            gen: 159,
            isKey: true,
            sub: n.sub,
          }}
          x={n.x}
          y={320}
          appearFrame={t.start + i * 15}
        />
      ))}
      <MigrationMap startFrame={t.start + 90} durationFrames={t.end - t.start - 90} />
      <Subtitle text="乾隆五十年　欽遠·欽運·欽迎　由連平遷廣西平南鵬化沙垌" startFrame={t.start + 30} endFrame={t.end} />
    </AbsoluteFill>
  );
};

// 160世福字辈展开
const FuziScene: React.FC = () => {
  const t = TIMELINE.fuzi;
  const fathers = [
    { name: "延魁", x: W / 2 - 400, sub: "慶賢長子" },
    { name: "延鴻", x: W / 2, sub: "慶賢次子" },
    { name: "延駿", x: W / 2 + 400, sub: "慶賢三子" },
  ];
  const sons = [
    { father: 0, names: ["福來", "福蘭", "福春"] },
    { father: 1, names: ["福南", "福輝"] },
    { father: 2, names: ["福銘"] },
  ];
  return (
    <AbsoluteFill>
      {fathers.map((f, i) => (
        <TreeNode
          key={`f${i}`}
          node={{ id: `f${i}`, name: f.name, gen: 159, sub: f.sub }}
          x={f.x}
          y={250}
          appearFrame={t.start + i * 12}
        />
      ))}
      {sons.map((s, fi) =>
        s.names.map((name, si) => {
          const fatherX = fathers[fi].x;
          const total = s.names.length;
          const spread = 130;
          const startX = fatherX - ((total - 1) * spread) / 2;
          const x = startX + si * spread;
          return (
            <TreeNode
              key={`s${fi}-${si}`}
              node={{ id: `s${fi}-${si}`, name, gen: 160 }}
              x={x}
              y={420}
              parentX={fatherX}
              parentY={270}
              appearFrame={t.start + 45 + si * 12 + fi * 30}
            />
          );
        })
      )}
      <Subtitle text="第一百六十世　福字輩　延魁·延鴻·延駿三支六子" startFrame={t.start + 60} endFrame={t.end - 30} />
    </AbsoluteFill>
  );
};

export const GenealogyTree: React.FC = () => {
  const t = TIMELINE;
  return (
    <AbsoluteFill style={{ fontFamily: '"KaiTi","楷体","SimSun","宋体",serif' }}>
      <Background />
      <Series>
        <Series.Sequence durationInFrames={t.opening.end - t.opening.start}>
          <OpeningScene />
        </Series.Sequence>
        <Series.Sequence durationInFrames={t.ancient1.end - t.ancient1.start}>
          <AncientScene fromGen={2} toGen={50} startFrame={0} framesPerNode={6} subtitle="夏商周時期" subtitleStart={15} subtitleEnd={120} />
        </Series.Sequence>
        <Series.Sequence durationInFrames={t.ancient2.end - t.ancient2.start}>
          <AncientScene fromGen={51} toGen={72} startFrame={0} framesPerNode={6} subtitle="春秋列國時期" subtitleStart={15} subtitleEnd={120} />
        </Series.Sequence>
        <Series.Sequence durationInFrames={t.zhangLiang.end - t.zhangLiang.start}>
          <AncientScene fromGen={73} toGen={73} startFrame={0} framesPerNode={0} subtitle="第七十三世　張良　漢留侯" subtitleStart={15} subtitleEnd={140} />
        </Series.Sequence>
        <Series.Sequence durationInFrames={t.ancient3.end - t.ancient3.start}>
          <AncientScene fromGen={74} toGen={145} startFrame={0} framesPerNode={3} pauseAt={{ gen: 106, frames: 60 }} subtitle="漢至明代　第一百六世張華" subtitleStart={200} subtitleEnd={280} />
        </Series.Sequence>
        <Series.Sequence durationInFrames={t.mingwu.end - t.mingwu.start}>
          <MingwuScene />
        </Series.Sequence>
        <Series.Sequence durationInFrames={t.zibei40.end - t.zibei40.start}>
          <Zibei40Scene />
        </Series.Sequence>
        <Series.Sequence durationInFrames={t.branch1.end - t.branch1.start}>
          <BranchScene />
        </Series.Sequence>
        <Series.Sequence durationInFrames={t.qinying.end - t.qinying.start}>
          <QinyingScene />
        </Series.Sequence>
        <Series.Sequence durationInFrames={t.fuzi.end - t.fuzi.start}>
          <FuziScene />
        </Series.Sequence>
      </Series>
    </AbsoluteFill>
  );
};
