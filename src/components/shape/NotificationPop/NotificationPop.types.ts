/**
 * @module components/shape/NotificationPop
 * @description NotificationPop 组件的 props 接口（调用说明书）。
 *              通知弹窗：卡片列表逐个 spring 从右滑入 + 渐显，支持角标、彩色圆点。
 * @source 外部模板收编（RVE notification-pop.tsx，reactvideoeditor.com）
 */
export type NotificationItem = {
  title: string;
  body: string;
  /** 圆点颜色，默认按 CHART_COLORS 循环取用 */
  color?: string;
  /** 该卡片的延迟帧数 */
  delay?: number;
  /** 右上角角标数字（不传则不显示角标） */
  badge?: string;
};

export type NotificationPopProps = {
  /** 通知卡片列表 */
  notifications: NotificationItem[];
  /** 标题（不传则不显示） */
  heading?: string;
  /** 卡片宽度，默认 320 */
  cardWidth?: number;
  /** 背景（默认透明，由外层画面控制背景） */
  backgroundColor?: string;
  /** 卡片底色，默认深灰 rgba(31,41,55,0.9) */
  cardColor?: string;
};
