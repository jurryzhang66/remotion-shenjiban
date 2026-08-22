# AreaChart（面积图）

> 分类：`shape/`（载体维度 · 图形）
> 来源：外部模板收编（RVE `area-chart.tsx`，reactvideoeditor.com 免费模板）

## 功能

折线 + 渐变面积 + 网格坐标轴 + 数据点，左→右展开动画、数据点逐个弹出，y 轴自动适配数据最大值。

## Props

| prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `data` | `{label, value}[]` | 必填 | 图表数据，x 按数组索引均匀分布 |
| `title` | `string` | 无 | 图表标题，不传不显示 |
| `lineColor` | `string` | `CHART_COLORS[0]` | 折线颜色 |
| `areaColor` | `string` | 同 `lineColor` | 面积渐变主色 |
| `width` | `number` | 900 | 画布宽度 |
| `height` | `number` | 500 | 画布高度 |
| `revealDuration` | `number` | 60 | 左→右展开动画帧数 |
| `pointsDuration` | `number` | `data.length*6` | 数据点弹出的总帧数 |
| `backgroundColor` | `string` | 透明 | 卡片背景，默认由外层画面控制 |
| `borderRadius` | `number` | 16 | 卡片圆角 |

## 用法示例

```tsx
<AreaChart
  data={[
    { label: "周一", value: 40 },
    { label: "周二", value: 80 },
    { label: "周三", value: 55 },
  ]}
  title="周流量"
  width={900}
  height={500}
/>
```

## 依赖

`theme/colors`（CHART_COLORS）、`theme/typography`（FONT_FAMILY）

## 迁移说明

- y 轴从固定 0~100 改为按数据最大值自动适配（原模板数据超 100 会画出界）。
- SVG 渐变/clip 的 `id` 改用 `useId()` 生成，避免同屏多实例冲突。
- 移除 `"use client"` 指令与写死的 Inter 字体，改用 `FONT_FAMILY`。
