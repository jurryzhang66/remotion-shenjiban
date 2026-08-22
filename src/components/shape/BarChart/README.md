# BarChart（柱状图）

> 分类：`shape/`（载体维度 · 图形）
> 来源：外部模板收编（RVE `chart-animation.tsx`，reactvideoeditor.com 免费模板）

## 功能

多色柱状图：柱子自底向上生长、数值标签随柱浮现、柱子按顺序错峰弹出，y 轴自动适配数据最大值。

## Props

| prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `data` | `{label, value}[]` | 必填 | 图表数据，x 按数组索引均匀分布 |
| `title` | `string` | 无 | 图表标题，不传不显示 |
| `subtitle` | `string` | 无 | 图表副标题，不传不显示 |
| `barColors` | `string[]` | `CHART_COLORS` | 柱子配色，循环取用 |
| `width` | `number` | 900 | 画布宽度 |
| `height` | `number` | 500 | 画布高度 |
| `backgroundColor` | `string` | 透明 | 卡片背景，默认由外层画面控制 |
| `borderRadius` | `number` | 16 | 卡片圆角 |
| `growDuration` | `number` | 15 | 每根柱子生长动画帧数 |
| `stagger` | `number` | 3 | 柱子间错峰间隔帧数 |

## 用法示例

```tsx
<BarChart
  data={[
    { label: "一月", value: 50 },
    { label: "二月", value: 80 },
    { label: "三月", value: 30 },
  ]}
  title="月度业绩"
  subtitle="2026 上半年"
/>
```

## 依赖

`theme/colors`（CHART_COLORS）、`theme/typography`（FONT_FAMILY）

## 迁移说明

- y 轴从固定 0~100 改为按数据最大值自动适配（原模板数据超 100 会画出界）。
- `filter` 的 `id` 改用 `useId()` 生成，避免同屏多实例冲突。
- 移除 `"use client"` 指令、写死的 Inter 字体、外层全屏背景（背景交由调用方控制）。
