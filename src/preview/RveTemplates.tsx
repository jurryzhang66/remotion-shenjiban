/**
 * @module RveTemplates
 * @description 预览注册：RVE 免费 Remotion 模板（remotion-templates-main/templates/，共 75 个）。
 *              本文件由脚本生成。模板为外部下载的独立组件，不参与共享积木库规范。
 *              已收编进公共库的模板（AreaChart/BarChart/DonutChart/CountdownTimer/MatrixRain/NotificationPop）
 *              从本列表移除，见 components/ 对应目录。
 *              Studio 左侧列表按 id（RVE- 前缀）逐个预览。
 */
import type { ComponentType } from "react";

import AnimatedList from "../../remotion-templates-main/templates/animated-list";
import AnimatedText from "../../remotion-templates-main/templates/animated-text";
import BlindsTransition from "../../remotion-templates-main/templates/blinds-transition";
import BokehCircles from "../../remotion-templates-main/templates/bokeh-circles";
import BounceText from "../../remotion-templates-main/templates/bounce-text";
import BubblePopText from "../../remotion-templates-main/templates/bubble-pop-text";
import CameraShake from "../../remotion-templates-main/templates/camera-shake";
import CardFlip from "../../remotion-templates-main/templates/card-flip";
import ChapterTitle from "../../remotion-templates-main/templates/chapter-title";
import CinematicTitleIntro from "../../remotion-templates-main/templates/cinematic-title-intro";
import CircularProgress from "../../remotion-templates-main/templates/circular-progress";
import ClockWipe from "../../remotion-templates-main/templates/clock-wipe";
import ComparisonChart from "../../remotion-templates-main/templates/comparison-chart";
import CountdownIntro from "../../remotion-templates-main/templates/countdown-intro";
import CreditsRoll from "../../remotion-templates-main/templates/credits-roll";
import CrossDissolve from "../../remotion-templates-main/templates/cross-dissolve";
import EndCard from "../../remotion-templates-main/templates/end-card";
import FadeThroughBlack from "../../remotion-templates-main/templates/fade-through-black";
import FilmBurn from "../../remotion-templates-main/templates/film-burn";
import FloatingBubbleText from "../../remotion-templates-main/templates/floating-bubble-text";
import GalleryGrid from "../../remotion-templates-main/templates/gallery-grid";
import GeometricPatterns from "../../remotion-templates-main/templates/geometric-patterns";
import GlitchText from "../../remotion-templates-main/templates/glitch-text";
import GradientShift from "../../remotion-templates-main/templates/gradient-shift";
import GridPulse from "../../remotion-templates-main/templates/grid-pulse";
import ImageCarousel from "../../remotion-templates-main/templates/image-carousel";
import ImageComparisonSlider from "../../remotion-templates-main/templates/image-comparison-slider";
import ImageZoomReveal from "../../remotion-templates-main/templates/image-zoom-reveal";
import IrisTransition from "../../remotion-templates-main/templates/iris-transition";
import KenBurns from "../../remotion-templates-main/templates/ken-burns";
import LetterboxReveal from "../../remotion-templates-main/templates/letterbox-reveal";
import LineChart from "../../remotion-templates-main/templates/line-chart";
import LiquidWave from "../../remotion-templates-main/templates/liquid-wave";
import LogoBlurReveal from "../../remotion-templates-main/templates/logo-blur-reveal";
import LogoBounceDrop from "../../remotion-templates-main/templates/logo-bounce-drop";
import LogoFadeReveal from "../../remotion-templates-main/templates/logo-fade-reveal";
import LogoGlitchReveal from "../../remotion-templates-main/templates/logo-glitch-reveal";
import LogoScaleRotate from "../../remotion-templates-main/templates/logo-scale-rotate";
import LogoSpinReveal from "../../remotion-templates-main/templates/logo-spin-reveal";
import LogoSplitReveal from "../../remotion-templates-main/templates/logo-split-reveal";
import LogoStrokeDraw from "../../remotion-templates-main/templates/logo-stroke-draw";
import LogoTypewriter from "../../remotion-templates-main/templates/logo-typewriter";
import LowerThird from "../../remotion-templates-main/templates/lower-third";
import MasonryGallery from "../../remotion-templates-main/templates/masonry-gallery";
import MorphTransition from "../../remotion-templates-main/templates/morph-transition";
import NoiseGrain from "../../remotion-templates-main/templates/noise-grain";
import ParallaxPan from "../../remotion-templates-main/templates/parallax-pan";
import ParticleExplosion from "../../remotion-templates-main/templates/particle-explosion";
import PhotoStack from "../../remotion-templates-main/templates/photo-stack";
import PictureInPicture from "../../remotion-templates-main/templates/picture-in-picture";
import PieChart from "../../remotion-templates-main/templates/pie-chart";
import PixelTransition from "../../remotion-templates-main/templates/pixel-transition";
import PolaroidFrame from "../../remotion-templates-main/templates/polaroid-frame";
import PoppingText from "../../remotion-templates-main/templates/popping-text";
import ProgressBars from "../../remotion-templates-main/templates/progress-bars";
import ProgressSteps from "../../remotion-templates-main/templates/progress-steps";
import PulsingText from "../../remotion-templates-main/templates/pulsing-text";
import PushTransition from "../../remotion-templates-main/templates/push-transition";
import QuoteCard from "../../remotion-templates-main/templates/quote-card";
import RotatingCarousel from "../../remotion-templates-main/templates/rotating-carousel";
import SlideText from "../../remotion-templates-main/templates/slide-text";
import SlideWipe from "../../remotion-templates-main/templates/slide-wipe";
import SoundWave from "../../remotion-templates-main/templates/sound-wave";
import SplitScreen from "../../remotion-templates-main/templates/split-screen";
import SpotlightReveal from "../../remotion-templates-main/templates/spotlight-reveal";
import Starfield from "../../remotion-templates-main/templates/starfield";
import StatCounter from "../../remotion-templates-main/templates/stat-counter";
import SubscribeReminder from "../../remotion-templates-main/templates/subscribe-reminder";
import TextHighlight from "../../remotion-templates-main/templates/text-highlight";
import TitleSplit from "../../remotion-templates-main/templates/title-split";
import TypewriterSubtitle from "../../remotion-templates-main/templates/typewriter-subtitle";
import VignettePulse from "../../remotion-templates-main/templates/vignette-pulse";
import WhipPan from "../../remotion-templates-main/templates/whip-pan";
import ZoomPulse from "../../remotion-templates-main/templates/zoom-pulse";
import ZoomThrough from "../../remotion-templates-main/templates/zoom-through";

export type RveTemplateDef = {
  id: string;
  component: ComponentType<Record<string, unknown>>;
  durationInFrames: number;
  width: number;
  height: number;
};

export const RVE_TEMPLATE_DEFS: RveTemplateDef[] = [
  { id: "RVE-AnimatedList", component: AnimatedList, durationInFrames: 150, width: 1920, height: 1080 },
  { id: "RVE-AnimatedText", component: AnimatedText, durationInFrames: 150, width: 1920, height: 1080 },
  { id: "RVE-BlindsTransition", component: BlindsTransition, durationInFrames: 150, width: 1920, height: 1080 },
  { id: "RVE-BokehCircles", component: BokehCircles, durationInFrames: 150, width: 1920, height: 1080 },
  { id: "RVE-BounceText", component: BounceText, durationInFrames: 150, width: 1920, height: 1080 },
  { id: "RVE-BubblePopText", component: BubblePopText, durationInFrames: 150, width: 1920, height: 1080 },
  { id: "RVE-CameraShake", component: CameraShake, durationInFrames: 150, width: 1920, height: 1080 },
  { id: "RVE-CardFlip", component: CardFlip, durationInFrames: 150, width: 1920, height: 1080 },
  { id: "RVE-ChapterTitle", component: ChapterTitle, durationInFrames: 150, width: 1920, height: 1080 },
  { id: "RVE-CinematicTitleIntro", component: CinematicTitleIntro, durationInFrames: 150, width: 1920, height: 1080 },
  { id: "RVE-CircularProgress", component: CircularProgress, durationInFrames: 150, width: 1920, height: 1080 },
  { id: "RVE-ClockWipe", component: ClockWipe, durationInFrames: 150, width: 1920, height: 1080 },
  { id: "RVE-ComparisonChart", component: ComparisonChart, durationInFrames: 150, width: 1920, height: 1080 },
  { id: "RVE-CountdownIntro", component: CountdownIntro, durationInFrames: 150, width: 1920, height: 1080 },
  { id: "RVE-CreditsRoll", component: CreditsRoll, durationInFrames: 150, width: 1920, height: 1080 },
  { id: "RVE-CrossDissolve", component: CrossDissolve, durationInFrames: 150, width: 1920, height: 1080 },
  { id: "RVE-EndCard", component: EndCard, durationInFrames: 150, width: 1920, height: 1080 },
  { id: "RVE-FadeThroughBlack", component: FadeThroughBlack, durationInFrames: 150, width: 1920, height: 1080 },
  { id: "RVE-FilmBurn", component: FilmBurn, durationInFrames: 150, width: 1920, height: 1080 },
  { id: "RVE-FloatingBubbleText", component: FloatingBubbleText, durationInFrames: 150, width: 1920, height: 1080 },
  { id: "RVE-GalleryGrid", component: GalleryGrid, durationInFrames: 150, width: 1920, height: 1080 },
  { id: "RVE-GeometricPatterns", component: GeometricPatterns, durationInFrames: 150, width: 1920, height: 1080 },
  { id: "RVE-GlitchText", component: GlitchText, durationInFrames: 150, width: 1920, height: 1080 },
  { id: "RVE-GradientShift", component: GradientShift, durationInFrames: 150, width: 1920, height: 1080 },
  { id: "RVE-GridPulse", component: GridPulse, durationInFrames: 150, width: 1920, height: 1080 },
  { id: "RVE-ImageCarousel", component: ImageCarousel, durationInFrames: 150, width: 1920, height: 1080 },
  { id: "RVE-ImageComparisonSlider", component: ImageComparisonSlider, durationInFrames: 150, width: 1920, height: 1080 },
  { id: "RVE-ImageZoomReveal", component: ImageZoomReveal, durationInFrames: 150, width: 1920, height: 1080 },
  { id: "RVE-IrisTransition", component: IrisTransition, durationInFrames: 150, width: 1920, height: 1080 },
  { id: "RVE-KenBurns", component: KenBurns, durationInFrames: 150, width: 1920, height: 1080 },
  { id: "RVE-LetterboxReveal", component: LetterboxReveal, durationInFrames: 150, width: 1920, height: 1080 },
  { id: "RVE-LineChart", component: LineChart, durationInFrames: 150, width: 1920, height: 1080 },
  { id: "RVE-LiquidWave", component: LiquidWave, durationInFrames: 150, width: 1920, height: 1080 },
  { id: "RVE-LogoBlurReveal", component: LogoBlurReveal, durationInFrames: 150, width: 1920, height: 1080 },
  { id: "RVE-LogoBounceDrop", component: LogoBounceDrop, durationInFrames: 150, width: 1920, height: 1080 },
  { id: "RVE-LogoFadeReveal", component: LogoFadeReveal, durationInFrames: 150, width: 1920, height: 1080 },
  { id: "RVE-LogoGlitchReveal", component: LogoGlitchReveal, durationInFrames: 150, width: 1920, height: 1080 },
  { id: "RVE-LogoScaleRotate", component: LogoScaleRotate, durationInFrames: 150, width: 1920, height: 1080 },
  { id: "RVE-LogoSpinReveal", component: LogoSpinReveal, durationInFrames: 150, width: 1920, height: 1080 },
  { id: "RVE-LogoSplitReveal", component: LogoSplitReveal, durationInFrames: 150, width: 1920, height: 1080 },
  { id: "RVE-LogoStrokeDraw", component: LogoStrokeDraw, durationInFrames: 150, width: 1920, height: 1080 },
  { id: "RVE-LogoTypewriter", component: LogoTypewriter, durationInFrames: 150, width: 1920, height: 1080 },
  { id: "RVE-LowerThird", component: LowerThird, durationInFrames: 150, width: 1920, height: 1080 },
  { id: "RVE-MasonryGallery", component: MasonryGallery, durationInFrames: 150, width: 1920, height: 1080 },
  { id: "RVE-MorphTransition", component: MorphTransition, durationInFrames: 150, width: 1920, height: 1080 },
  { id: "RVE-NoiseGrain", component: NoiseGrain, durationInFrames: 150, width: 1920, height: 1080 },
  { id: "RVE-ParallaxPan", component: ParallaxPan, durationInFrames: 150, width: 1920, height: 1080 },
  { id: "RVE-ParticleExplosion", component: ParticleExplosion, durationInFrames: 150, width: 1920, height: 1080 },
  { id: "RVE-PhotoStack", component: PhotoStack, durationInFrames: 150, width: 1920, height: 1080 },
  { id: "RVE-PictureInPicture", component: PictureInPicture, durationInFrames: 150, width: 1920, height: 1080 },
  { id: "RVE-PieChart", component: PieChart, durationInFrames: 150, width: 1920, height: 1080 },
  { id: "RVE-PixelTransition", component: PixelTransition, durationInFrames: 150, width: 1920, height: 1080 },
  { id: "RVE-PolaroidFrame", component: PolaroidFrame, durationInFrames: 150, width: 1920, height: 1080 },
  { id: "RVE-PoppingText", component: PoppingText, durationInFrames: 150, width: 1920, height: 1080 },
  { id: "RVE-ProgressBars", component: ProgressBars, durationInFrames: 150, width: 1920, height: 1080 },
  { id: "RVE-ProgressSteps", component: ProgressSteps, durationInFrames: 150, width: 1920, height: 1080 },
  { id: "RVE-PulsingText", component: PulsingText, durationInFrames: 150, width: 1920, height: 1080 },
  { id: "RVE-PushTransition", component: PushTransition, durationInFrames: 150, width: 1920, height: 1080 },
  { id: "RVE-QuoteCard", component: QuoteCard, durationInFrames: 150, width: 1920, height: 1080 },
  { id: "RVE-RotatingCarousel", component: RotatingCarousel, durationInFrames: 150, width: 1920, height: 1080 },
  { id: "RVE-SlideText", component: SlideText, durationInFrames: 150, width: 1920, height: 1080 },
  { id: "RVE-SlideWipe", component: SlideWipe, durationInFrames: 150, width: 1920, height: 1080 },
  { id: "RVE-SoundWave", component: SoundWave, durationInFrames: 150, width: 1920, height: 1080 },
  { id: "RVE-SplitScreen", component: SplitScreen, durationInFrames: 150, width: 1920, height: 1080 },
  { id: "RVE-SpotlightReveal", component: SpotlightReveal, durationInFrames: 150, width: 1920, height: 1080 },
  { id: "RVE-Starfield", component: Starfield, durationInFrames: 150, width: 1920, height: 1080 },
  { id: "RVE-StatCounter", component: StatCounter, durationInFrames: 150, width: 1920, height: 1080 },
  { id: "RVE-SubscribeReminder", component: SubscribeReminder, durationInFrames: 150, width: 1920, height: 1080 },
  { id: "RVE-TextHighlight", component: TextHighlight, durationInFrames: 150, width: 1920, height: 1080 },
  { id: "RVE-TitleSplit", component: TitleSplit, durationInFrames: 150, width: 1920, height: 1080 },
  { id: "RVE-TypewriterSubtitle", component: TypewriterSubtitle, durationInFrames: 150, width: 1920, height: 1080 },
  { id: "RVE-VignettePulse", component: VignettePulse, durationInFrames: 150, width: 1920, height: 1080 },
  { id: "RVE-WhipPan", component: WhipPan, durationInFrames: 150, width: 1920, height: 1080 },
  { id: "RVE-ZoomPulse", component: ZoomPulse, durationInFrames: 150, width: 1920, height: 1080 },
  { id: "RVE-ZoomThrough", component: ZoomThrough, durationInFrames: 150, width: 1920, height: 1080 },
];
