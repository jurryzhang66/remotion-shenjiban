/**
 * @module Root
 * @description 唯一注册入口：只声明 Composition，不写业务逻辑。
 *              正式视频通过 VIDEO_DEFS 配置数组统一注册（含横/竖 × 带字幕/纯画面 变体），
 *              归档示例在 ARCHIVE_DEFS 单独注册。
 *              新视频流程：projects/<项目>/<名>/ 建目录（index.ts 导出组件+时长）→ 在此加一行配置。
 */
import "./index.css";
import { Composition, Folder } from "remotion";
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
import { TianSheRi, tianSheRiDurationInFrames } from "./projects/TianSheRi";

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
import { NewComposition } from "./NewComposition";

const FPS = 30;
const LANDSCAPE = { width: 1920, height: 1080 } as const;
const PORTRAIT = { width: 1080, height: 1920 } as const;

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
const tianSheRiSchema = z.object({
  includeAudio: z.boolean(),
  includeSubtitles: z.boolean(),
  exportSubtitleFile: z.boolean(),
  audioSrc: z.string().optional(),
});

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="MyComposition"
        component={Wuxing}
        durationInFrames={wuxingDurationInFrames}
        fps={FPS}
        width={1920}
        height={1080}
        schema={renderConfigSchema}
        defaultProps={{ renderConfig: { ...DEFAULT_RENDER_CONFIG } }}
      />
      <Composition
        id="MyComposition-NoSub"
        component={Wuxing}
        durationInFrames={wuxingDurationInFrames}
        fps={FPS}
        width={1920}
        height={1080}
        schema={renderConfigSchema}
        defaultProps={{
          renderConfig: {
            includeAudio: false,
            includeSubtitles: false,
            exportSubtitleFile: false,
          },
        }}
      />
      <Composition
        id="MyComposition-Vertical"
        component={Wuxing}
        durationInFrames={wuxingDurationInFrames}
        fps={FPS}
        width={1080}
        height={1920}
        schema={renderConfigSchema}
        defaultProps={{ renderConfig: { ...DEFAULT_RENDER_CONFIG } }}
      />
      <Composition
        id="MyComposition-Vertical-NoSub"
        component={Wuxing}
        durationInFrames={wuxingDurationInFrames}
        fps={FPS}
        width={1080}
        height={1920}
        schema={renderConfigSchema}
        defaultProps={{
          renderConfig: {
            includeAudio: false,
            includeSubtitles: false,
            exportSubtitleFile: false,
          },
        }}
      />
      <Composition
        id="TwelveBranches"
        component={TwelveEarthlyBranches}
        durationInFrames={twelveBranchesDurationInFrames}
        fps={FPS}
        width={1920}
        height={1080}
        schema={renderConfigSchema}
        defaultProps={{ renderConfig: { ...DEFAULT_RENDER_CONFIG } }}
      />
      <Composition
        id="TwelveBranches-NoSub"
        component={TwelveEarthlyBranches}
        durationInFrames={twelveBranchesDurationInFrames}
        fps={FPS}
        width={1920}
        height={1080}
        schema={renderConfigSchema}
        defaultProps={{
          renderConfig: {
            includeAudio: false,
            includeSubtitles: false,
            exportSubtitleFile: false,
          },
        }}
      />
      <Composition
        id="TwelveBranches-Vertical"
        component={TwelveEarthlyBranches}
        durationInFrames={twelveBranchesDurationInFrames}
        fps={FPS}
        width={1080}
        height={1920}
        schema={renderConfigSchema}
        defaultProps={{ renderConfig: { ...DEFAULT_RENDER_CONFIG } }}
      />
      <Composition
        id="TwelveBranches-Vertical-NoSub"
        component={TwelveEarthlyBranches}
        durationInFrames={twelveBranchesDurationInFrames}
        fps={FPS}
        width={1080}
        height={1920}
        schema={renderConfigSchema}
        defaultProps={{
          renderConfig: {
            includeAudio: false,
            includeSubtitles: false,
            exportSubtitleFile: false,
          },
        }}
      />
      <Composition
        id="TianYiGuiRen-Vertical-NoSub"
        component={TianYiGuiRen}
        durationInFrames={guirenDurationInFrames}
        fps={FPS}
        width={1080}
        height={1920}
        schema={renderConfigSchema}
        defaultProps={{
          renderConfig: {
            includeAudio: false,
            includeSubtitles: false,
            exportSubtitleFile: false,
          },
        }}
      />
      <Composition
        id="TianYiGuiRenAlt"
        component={TianYiGuiRenAlt}
        durationInFrames={guirenAltDurationInFrames}
        fps={FPS}
        width={1920}
        height={1080}
        schema={guirenAltSchema}
        defaultProps={{
          renderConfig: { ...DEFAULT_RENDER_CONFIG },
          showRing: false,
        }}
      />
      <Composition
        id="TianYiGuiRenAlt-Vertical"
        component={TianYiGuiRenAlt}
        durationInFrames={guirenAltDurationInFrames}
        fps={FPS}
        width={1080}
        height={1920}
        schema={guirenAltSchema}
        defaultProps={{
          renderConfig: { ...DEFAULT_RENDER_CONFIG },
          showRing: false,
        }}
      />
      <Composition
        id="HelloWorld"
        component={HelloWorld}
        durationInFrames={150}
        fps={FPS}
        width={1920}
        height={1080}
        schema={myCompSchema}
        defaultProps={{
          titleText: "Welcome to Remotion",
          titleColor: "#000000",
          logoColor1: "#91EAE4",
          logoColor2: "#86A8E7",
        }}
      />
      <Composition
        id="OnlyLogo"
        component={Logo}
        durationInFrames={150}
        fps={FPS}
        width={1920}
        height={1080}
        schema={myCompSchema2}
        defaultProps={{ logoColor1: "#91dAE2", logoColor2: "#86A8E7" }}
      />
      <Composition
        id="TextAnimation"
        component={TextAnimation}
        durationInFrames={450}
        fps={FPS}
        width={1920}
        height={1080}
        schema={textAnimationSchema}
        defaultProps={{
          titleText: "用代码做视频",
          subtitleText: "Remotion 让动画触手可及",
          bgColor: "#0f0f1e",
          titleColor: "#ffffff",
          subtitleColor: "#a0a0c0",
          accentColor: "#7c3aed",
        }}
      />
      <Composition
        id="ChapterSequence"
        component={ChapterSequence}
        durationInFrames={720}
        fps={FPS}
        width={1920}
        height={1080}
      />
      <Composition
        id="MapRoute"
        component={MapRoute}
        durationInFrames={600}
        fps={FPS}
        width={1920}
        height={1080}
      />
      <Composition
        id="Showcase"
        component={Showcase}
        durationInFrames={240}
        fps={FPS}
        width={1920}
        height={1080}
      />
      <Composition
        id="Genealogy"
        component={GenealogyTree}
        durationInFrames={2700}
        fps={FPS}
        width={1920}
        height={1080}
      />
      {/*
       * 保持测试 Composition 为静态 JSX：Remotion Studio 的官方“Delete..."
       * 使用 AST codemod 删除 <Composition> 节点。若放入 VIDEO_DEFS.map，
       * Studio 无法定位这个 Composition，UI 删除会失败。
       */}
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
      <Composition
        id="PalmBranches"
        component={PalmBranches}
        durationInFrames={palmBranchesDurationInFrames}
        fps={FPS}
        width={LANDSCAPE.width}
        height={LANDSCAPE.height}
        schema={palmRenderSchema}
        defaultProps={{
          renderConfig: { ...DEFAULT_RENDER_CONFIG },
          includeAudio: true,
          includeSubtitles: true,
          exportSubtitleFile: false,
        }}
      />
      <Composition
        id="PalmBranches-Vertical"
        component={PalmBranches}
        durationInFrames={palmBranchesDurationInFrames}
        fps={FPS}
        width={PORTRAIT.width}
        height={PORTRAIT.height}
        schema={palmRenderSchema}
        defaultProps={{
          renderConfig: { ...DEFAULT_RENDER_CONFIG },
          includeAudio: true,
          includeSubtitles: true,
          exportSubtitleFile: false,
        }}
      />
      <Composition
        id="TianSheRi"
        component={TianSheRi}
        durationInFrames={tianSheRiDurationInFrames}
        fps={FPS}
        width={LANDSCAPE.width}
        height={LANDSCAPE.height}
        schema={tianSheRiSchema}
        defaultProps={{
          includeAudio: false,
          includeSubtitles: false,
          exportSubtitleFile: false,
        }}
      />
      <Composition
        id="TianSheRi-Vertical"
        component={TianSheRi}
        durationInFrames={tianSheRiDurationInFrames}
        fps={FPS}
        width={PORTRAIT.width}
        height={PORTRAIT.height}
        schema={tianSheRiSchema}
        defaultProps={{ includeAudio: false, includeSubtitles: true, exportSubtitleFile: false }}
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
      <Folder name="NewFolder" />
      <Composition
        id="NewComposition"
        component={NewComposition}
        durationInFrames={150}
        fps={30}
        width={1920}
        height={1080}
      />
      <Folder name="周易基础"></Folder>
      <Folder name="天赦日" />
    </>
  );
};
