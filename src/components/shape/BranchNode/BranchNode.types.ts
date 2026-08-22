/**
 * @module components/shape/BranchNode
 * @description BranchNode 组件的 props 接口（调用说明书）。
 *              variant="plain"：汉字居中（十二地支视频用）；
 *              variant="avatar"：生肖头像 + 汉字偏下（天乙贵人视频用）。
 */
import type { BranchInfo } from "../../../data/branches";

export type BranchNodeProps = {
  /** 地支数据（name/wuxing/zodiac），见 data/branches */
  branch: BranchInfo;
  /** 中心 X 坐标（SVG 坐标系） */
  x: number;
  /** 中心 Y 坐标（SVG 坐标系） */
  y: number;
  /** 节点透明度 0~1 */
  opacity: number;
  /** 缩放系数（弹出动画用） */
  scale: number;
  /** 发光强度 0~1（闪烁/高亮用） */
  glow: number;
  /** 主圆半径 */
  nodeRadius: number;
  /** plain=汉字居中；avatar=带头像、汉字偏下 */
  variant?: "plain" | "avatar";
  /** variant="avatar" 时的头像直径 */
  avatarSize?: number;
  /** variant="avatar" 时的圆形裁剪 id（同帧内需唯一） */
  clipId?: string;
  /** 覆盖发光颜色（默认五行色；天乙贵人用金色） */
  glowColor?: string;
};
