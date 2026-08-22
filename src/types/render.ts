/**
 * @module types/render
 * @description RenderConfig —— 项目的"导出配置"（不是预览控制）。
 *
 * 铁律（与整体架构强绑定）：
 * 1. 预览 ≠ 导出
 *    Studio 预览永远加载 Audio + Subtitle（看完整效果）；
 *    RenderConfig 只决定"导出/渲染"时的最终产物。
 * 2. 积木不负责导出
 *    components/ 里的公共积木永远不读、不关心 RenderConfig，
 *    积木里绝对不允许出现 export: true 之类字段。
 * 3. AI 只产出 RenderConfig JSON
 *    <AudioLayer /> / <SubtitleLayer /> 的挂载逻辑由项目架构统一负责，
 *    不允许 AI 在项目里自由拼写 <Audio /> <Subtitle />。
 */
export type RenderConfig = {
  /** 导出时是否带音频。true → 项目挂载 <AudioLayer />；false → 不挂载 */
  includeAudio: boolean;

  /** 导出时字幕是否作为画面的一部分渲染/烧录。true → 项目挂载 <SubtitleLayer /> */
  includeSubtitles: boolean;

  /** 导出时是否额外生成 SRT 字幕文件（渲染管线产物，不进组件树） */
  exportSubtitleFile: boolean;
};

/**
 * 第一阶段只启用以上三个字段。
 * 以后按需扩展（现在不要加）：
 *
 * export type RenderConfig = {
 *   includeAudio: boolean;
 *   includeSubtitles: boolean;
 *   exportSubtitleFile: boolean;
 *
 *   includeWatermark: boolean;
 *   includeLogo: boolean;
 *   includeBackgroundMusic: boolean;
 *   includeVoiceover: boolean;
 *   // ... SFX 等
 * };
 */
