# NotificationPop（通知弹窗）

> 分类：`shape/`（载体维度 · 图形）
> 来源：外部模板收编（RVE `notification-pop.tsx`，reactvideoeditor.com 免费模板）

## 功能

移动端风格通知弹窗：卡片列表逐个 spring 从右侧滑入 + 渐显，支持彩色圆点、标题正文、右上角角标，整体右对齐堆叠。

## Props

| prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `notifications` | `NotificationItem[]` | 必填 | 通知卡片列表 |
| `heading` | `string` | 无 | 面板标题（左上角），不传不显示 |
| `cardWidth` | `number` | 320 | 卡片宽度 |
| `backgroundColor` | `string` | 透明 | 面板背景，默认由外层画面控制 |
| `cardColor` | `string` | 深灰半透明 | 卡片底色 |

`NotificationItem`：

| 字段 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `title` | `string` | 必填 | 标题 |
| `body` | `string` | 必填 | 正文 |
| `color` | `string` | 按色板循环 | 圆点颜色 |
| `delay` | `number` | `i*20` | 延迟帧数 |
| `badge` | `string` | 无 | 右上角角标，不传不显示 |

## 用法示例

```tsx
<NotificationPop
  heading="通知"
  notifications={[
    { title: "新消息", body: "有人回复了你", badge: "3" },
    { title: "渲染完成", body: "视频已导出", delay: 20 },
  ]}
/>
```

## 依赖

`remotion`（interpolate/spring）、`theme/colors`（CHART_COLORS）、`theme/typography`（FONT_FAMILY）

## 迁移说明

- 通知数据、标题、卡片宽度、颜色全部参数化（原模板写死）。
- 角标从"仅第一条固定显示 3"改为可配 `badge` 字段。
- 移除 `"use client"` 指令、写死的 Inter 字体；背景默认透明交由外层控制。
