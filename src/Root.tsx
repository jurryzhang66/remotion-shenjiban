/**
 * @module Root
 * @description 唯一注册入口：只声明 Composition，不写业务逻辑。
 *              正式视频通过 VIDEO_DEFS 配置数组统一注册（含横/竖 × 带字幕/纯画面 变体），
 *              归档示例在 ARCHIVE_DEFS 单独注册。
 *              新视频流程：projects/<项目>/<名>/ 建目录（index.ts 导出组件+时长）→ 在此加一行配置。
 */
import "./index.css";
import { Composition } from "remotion";
import type { ComponentType } from "react";
import { z } from "zod";

// ============ 正式视频模块（遵循模块化规范） ============
import {
  Wuxing,
  wuxingDurationInFrames,
} from "./projects/YiXueTutorial/wuxing";
import {
  TwelveEarthlyBranches,
  twelveBranchesDurationInFrames,
} from "./projects/YiXueTutorial/twelve-branches";
import {
  PalmBranches,
  palmBranchesDurationInFrames,
} from "./projects/YiXueTutorial/palm-branches";
import {
  TianYiGuiRen,
  guirenDurationInFrames,
  TianYiGuiRenAlt,
  guirenAltDurationInFrames,
} from "./videos/tianyi-guiren";
// ============ 测试项目（用于验证 Composition 删除行为） ============
import { Abc, abcDurationInFrames } from "./projects/abc";

// ============ 渲染配置（导出配置 + 参数化 schema） ============
import { DEFAULT_RENDER_CONFIG, renderConfigSchema } from "./config/render";

// ============ 预览：共享组件陈列页 ============
import { Showcase } from "./preview/Showcase";
// ============ 预览：外部下载的 RVE 模板（remotion-templates-main/templates/，不参与共享规范） ============
import { RVE_TEMPLATE_DEFS } from "./preview/RveTemplates";

// ============ 归档示例（脚手架自带/一次性，不参与共享规范） ============
import { HelloWorld, myCompSchema } from "./videos/_archive/HelloWorld";
import { Logo, myCompSchema2 } from "./videos/_archive/HelloWorld/Logo";
import {
  TextAnimation,
  textAnimationSchema,
} from "./videos/_archive/TextAnimation";
import { ChapterSequence } from "./videos/_archive/ChapterSequence";
import { MapRoute } from "./videos/_archive/MapRoute";
import { GenealogyTree } from "./videos/_archive/Genealogy/GenealogyTree";

const FPS = 30;
const LANDSCAPE = { width: 1920, height: 1080 } as const;
const PORTRAIT = { width: 1080, height: 1920 } as const;

type VideoDef = {
  id: string;
  component: ComponentType<any>;
  durationInFrames: number;
  width: number;
  height: number;
  schema?: any;
  defaultProps?: Record<string, unknown>;
};

/**
 * 生成 横屏带字幕 / 横屏纯画面 / 竖屏带字幕 / 竖屏纯画面 四个标准变体。
 * Composition id 变体后缀约定：`<id>` / `<id>-NoSub` / `<id>-Vertical` / `<id>-Vertical-NoSub`。
 * 预览 defaultProps 永远全开（铁律 1：预览 ≠ 导出）。
 */
const variants = (def: VideoDef): VideoDef[] => [
  {
    ...def,
    defaultProps: {
      ...def.defaultProps,
      renderConfig: { ...DEFAULT_RENDER_CONFIG },
    },
  },
  {
    ...def,
    id: `${def.id}-NoSub`,
    defaultProps: {
      ...def.defaultProps,
      renderConfig: {
        includeAudio: false,
        includeSubtitles: false,
        exportSubtitleFile: false,
      },
    },
  },
  {
    ...def,
    id: `${def.id}-Vertical`,
    width: PORTRAIT.width,
    height: PORTRAIT.height,
    defaultProps: {
      ...def.defaultProps,
      renderConfig: { ...DEFAULT_RENDER_CONFIG },
    },
  },
  {
    ...def,
    id: `${def.id}-Vertical-NoSub`,
    width: PORTRAIT.width,
    height: PORTRAIT.height,
    defaultProps: {
      ...def.defaultProps,
      renderConfig: {
        includeAudio: false,
        includeSubtitles: false,
        exportSubtitleFile: false,
      },
    },
  },
];

/** 只注册 横屏+竖屏 两个带字幕变体（候选版用） */
const variantsTwo = (def: VideoDef): VideoDef[] => [
  {
    ...def,
    defaultProps: {
      ...def.defaultProps,
      renderConfig: { ...DEFAULT_RENDER_CONFIG },
    },
  },
  {
    ...def,
    id: `${def.id}-Vertical`,
    width: PORTRAIT.width,
    height: PORTRAIT.height,
    defaultProps: {
      ...def.defaultProps,
      renderConfig: { ...DEFAULT_RENDER_CONFIG },
    },
  },
];

/** TianYiGuiRenAlt 除了 renderConfig 还有 showRing 开关，单独扩展 schema */
const guirenAltSchema = z.object({
  renderConfig: renderConfigSchema,
  showRing: z.boolean().optional(),
});
const palmRenderSchema = z.object({
  includeAudio: z.boolean(),
  includeSubtitles: z.boolean(),
  exportSubtitleFile: z.boolean(),
});

/** 正式视频注册表：加新视频在这里加一行 */
const VIDEO_DEFS: VideoDef[] = [
  // 五行生克（原 MyComposition）
  ...variants({
    id: "MyComposition",
    component: Wuxing,
    durationInFrames: wuxingDurationInFrames,
    ...LANDSCAPE,
    schema: renderConfigSchema,
  }),
  // 十二地支
  ...variants({
    id: "TwelveBranches",
    component: TwelveEarthlyBranches,
    durationInFrames: twelveBranchesDurationInFrames,
    ...LANDSCAPE,
    schema: renderConfigSchema,
  }),
  // 十二地支掌（照片底 + 关系连线，仅横屏+竖屏两个变体，字幕音频走 renderConfig 开关）
  ...variantsTwo({
    id: "PalmBranches",
    component: PalmBranches,
    durationInFrames: palmBranchesDurationInFrames,
    ...LANDSCAPE,
    schema: palmRenderSchema,
  }).map((def) => ({
    ...def,
    defaultProps: {
      ...def.defaultProps,
      includeAudio: true,
      includeSubtitles: true,
      exportSubtitleFile: false,
    },
  })),
  // 天乙贵人（仅保留竖屏纯画面一个变体）
  ...variants({
    id: "TianYiGuiRen",
    component: TianYiGuiRen,
    durationInFrames: guirenDurationInFrames,
    ...LANDSCAPE,
    schema: renderConfigSchema,
  }).filter((def) => def.id === "TianYiGuiRen-Vertical-NoSub"),
  // 天乙贵人（简化版 div+Img，对比候选）
  ...variantsTwo({
    id: "TianYiGuiRenAlt",
    component: TianYiGuiRenAlt,
    durationInFrames: guirenAltDurationInFrames,
    ...LANDSCAPE,
    schema: guirenAltSchema,
  }),
];

/** 归档示例注册表（保留可跑，不参与规范） */
const ARCHIVE_DEFS: VideoDef[] = [
  {
    id: "HelloWorld",
    component: HelloWorld,
    durationInFrames: 150,
    ...LANDSCAPE,
    schema: myCompSchema,
    defaultProps: {
      titleText: "Welcome to Remotion",
      titleColor: "#000000",
      logoColor1: "#91EAE4",
      logoColor2: "#86A8E7",
    },
  },
  {
    id: "OnlyLogo",
    component: Logo,
    durationInFrames: 150,
    ...LANDSCAPE,
    schema: myCompSchema2,
    defaultProps: {
      logoColor1: "#91dAE2" as const,
      logoColor2: "#86A8E7" as const,
    },
  },
  {
    id: "TextAnimation",
    component: TextAnimation,
    durationInFrames: 450,
    ...LANDSCAPE,
    schema: textAnimationSchema,
    defaultProps: {
      titleText: "用代码做视频",
      subtitleText: "Remotion 让动画触手可及",
      bgColor: "#0f0f1e",
      titleColor: "#ffffff",
      subtitleColor: "#a0a0c0",
      accentColor: "#7c3aed",
    },
  },
  {
    id: "ChapterSequence",
    component: ChapterSequence,
    durationInFrames: 720,
    ...LANDSCAPE,
  },
  { id: "MapRoute", component: MapRoute, durationInFrames: 600, ...LANDSCAPE },
];

/** 预览型 Composition（非交付视频，仅开发用） */
const PREVIEW_DEFS: VideoDef[] = [
  {
    id: "Showcase",
    component: Showcase,
    durationInFrames: 240,
    ...LANDSCAPE,
  },
];

export const RemotionRoot: React.FC = () => {
  return (
    <>
      {VIDEO_DEFS.map((def) => (
        <Composition
          key={def.id}
          id={def.id}
          component={def.component}
          durationInFrames={def.durationInFrames}
          fps={FPS}
          width={def.width}
          height={def.height}
          schema={def.schema}
          defaultProps={def.defaultProps as any}
        />
      ))}
      {ARCHIVE_DEFS.map((def) => (
        <Composition
          key={def.id}
          id={def.id}
          component={def.component}
          durationInFrames={def.durationInFrames}
          fps={FPS}
          width={def.width}
          height={def.height}
          schema={def.schema}
          defaultProps={def.defaultProps as any}
        />
      ))}
      {PREVIEW_DEFS.map((def) => (
        <Composition
          key={def.id}
          id={def.id}
          component={def.component}
          durationInFrames={def.durationInFrames}
          fps={FPS}
          width={def.width}
          height={def.height}
          schema={def.schema}
          defaultProps={def.defaultProps as any}
        />
      ))}
      {/*
       * 保持测试 Composition 为静态 JSX：Remotion Studio 的官方“Delete..."
       * 使用 AST codemod 删除 <Composition> 节点。若放入 VIDEO_DEFS.map，
       * Studio 无法定位这个 Composition，UI 删除会失败。
       */}

      <Composition
        id="Genealogy"
        component={GenealogyTree}
        durationInFrames={2700}
        fps={FPS}
        width={LANDSCAPE.width}
        height={LANDSCAPE.height}
      />
      <Composition
        id="PalmBranches-Calibration"
        component={PalmBranches}
        durationInFrames={palmBranchesDurationInFrames}
        fps={FPS}
        width={PORTRAIT.width}
        height={PORTRAIT.height}
        defaultProps={{
          calibration: true,
          renderConfig: { ...DEFAULT_RENDER_CONFIG },
        }}
      />
      {RVE_TEMPLATE_DEFS.map((def) => (
        <Composition
          key={def.id}
          id={def.id}
          component={def.component}
          durationInFrames={def.durationInFrames}
          fps={FPS}
          width={def.width}
          height={def.height}
        />
      ))}
    </>
  );
};
