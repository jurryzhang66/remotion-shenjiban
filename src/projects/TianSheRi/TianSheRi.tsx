import React from "react";
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from "remotion";
import {getLayout} from "../../theme/layouts";
import {GOLD, BG_COLOR, TEXT_DARK} from "../../theme/colors";
import {LAYOUT, SCENES, TOTAL_FRAMES} from "./config";
import {QUERY_STEPS, SEASON_RULES} from "./data";
import {AudioLayer} from "./audio/AudioLayer";
import {SubtitleLayer} from "./subtitles/SubtitleLayer";
export type TianSheRiProps = {includeAudio?: boolean; includeSubtitles?: boolean; exportSubtitleFile?: boolean; audioSrc?: string};
const InRange: React.FC<{range: readonly [number, number]; children: React.ReactNode}> = ({range, children}) => { const f = useCurrentFrame(); return f >= range[0] && f < range[1] ? <>{children}</> : null; };
export const TianSheRi: React.FC<TianSheRiProps> = ({includeAudio = false, includeSubtitles = true, audioSrc}) => {
  const frame = useCurrentFrame(); const {width, height} = useVideoConfig(); const L = getLayout(LAYOUT, width, height);
  const progress = interpolate(frame, [0, TOTAL_FRAMES], [0, 1], {extrapolateRight: "clamp"});
  return <AbsoluteFill style={{background: BG_COLOR, color: TEXT_DARK, fontFamily: "sans-serif", overflow: "hidden"}}>
    <div style={{position: "absolute", inset: 0, opacity: 0.08, background: `radial-gradient(circle at 50% 35%, ${GOLD}, transparent 55%)`}} />
    <div style={{position: "relative", zIndex: 1, display: "flex", flexDirection: "column", alignItems: "center", padding: `${L.top}px 5%`, height: "100%", boxSizing: "border-box"}}>
      <InRange range={SCENES.hook}><h1 style={{fontSize: L.titleSize, margin: "15% 0 25px", color: GOLD}}>天赦日，真的是百事皆宜吗？</h1><p style={{fontSize: L.bodySize}}>很多人第一步就查错了</p></InRange>
      <InRange range={SCENES.fixed}><h2 style={{fontSize: L.titleSize * .65}}>它不是每年固定的某一天</h2><p style={{fontSize: L.bodySize}}>先确定季节，再查当天日柱</p></InRange>
      <InRange range={SCENES.rules}><h2 style={{fontSize: L.titleSize * .65}}>四季查询口诀</h2><div style={{display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 22, maxWidth: L.cardWidth * 2.2}}>{SEASON_RULES.map((r, i) => <div key={r.season} style={{width: L.cardWidth, padding: 24, borderRadius: 18, background: "#fff", border: `3px solid ${GOLD}`, textAlign: "center", opacity: interpolate(frame, [SCENES.rules[0] + i * 15, SCENES.rules[0] + i * 15 + 12], [0, 1], {extrapolateLeft: "clamp", extrapolateRight: "clamp"})}}><div style={{fontSize: L.bodySize}}>{r.season}</div><strong style={{fontSize: L.titleSize * .55, color: GOLD}}>{r.pillar}</strong><div style={{fontSize: L.bodySize * .55}}>{r.note}</div></div>)}</div></InRange>
      <InRange range={SCENES.steps}><h2 style={{fontSize: L.titleSize * .65}}>实际查询：三步</h2>{QUERY_STEPS.map((s, i) => <div key={s} style={{fontSize: L.bodySize, margin: "18px 0", opacity: interpolate(frame, [SCENES.steps[0] + i * 18, SCENES.steps[0] + i * 18 + 12], [0, 1], {extrapolateLeft: "clamp", extrapolateRight: "clamp"})}}><span style={{color: GOLD, fontWeight: 700}}>0{i + 1} </span>{s}</div>)}</InRange>
      <InRange range={SCENES.ming}><h2 style={{fontSize: L.titleSize * .65, color: GOLD}}>八字命局</h2><p style={{fontSize: L.bodySize}}>出生日期 → 四柱 → 看命局结构</p><p style={{fontSize: L.bodySize * .7}}>这是分析“人”的命理语境</p></InRange>
      <InRange range={SCENES.ke}><h2 style={{fontSize: L.titleSize * .65, color: GOLD}}>择日日课</h2><p style={{fontSize: L.bodySize}}>计划办事日期 → 查天赦日 → 再看事项、八字、冲忌</p><p style={{fontSize: L.bodySize * .7}}>这是选择“事”的日期与时辰</p></InRange>
      <InRange range={SCENES.summary}><h2 style={{fontSize: L.titleSize * .6}}>命局看人，日课看事</h2><p style={{fontSize: L.bodySize}}>天赦日是参考，不是万能通行证</p></InRange>
    </div>
    {includeAudio && <AudioLayer audioSrc={audioSrc} />}{includeSubtitles && <SubtitleLayer />}
    <div style={{position: "absolute", bottom: 25, left: 0, right: 0, height: 4, background: `linear-gradient(90deg, ${GOLD} ${progress * 100}%, transparent 0)`}} />
  </AbsoluteFill>;
};
export const tianSheRiDurationInFrames = TOTAL_FRAMES;
