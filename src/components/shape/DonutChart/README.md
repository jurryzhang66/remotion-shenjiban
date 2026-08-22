# DonutChart（环形图）

> 分类：`shape/`（载体维度 · 图形）
> 来源：外部模板收编（RVE `donut-chart.tsx`，reactvideoeditor.com 免费模板）

## 功能

分段环形图：圆环按段依次展开、中心大数字滚动增长、底部图例逐条渐显。

## Props

| prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `segments` | `{label, value, color?}[]` | 必填 | 分段数据，value 之和为总量 |
| `title` | `string` | 无 | 图表标题，不传不显示 |
| `centerValue` | `number` | 第一段 value | 中心大数字（做 0→值 滚动动画） |
| `centerLabel` | `string` | 无 | 中心小字，不传不显示 |
| `width` | `number` | 600 | 画布宽度 |
| `height` | `number` | 520 | 画布高度 |
| `radius` | `number` | 120 | 圆环半径 |
| `strokeWidth` | `number` | 20 | 圆环线宽 |
| `backgroundColor` | `string` | 透明 | 卡片背景，默认由外层画面控制 |
| `borderRadius` | `number` | 16 | 卡片圆角 |
| `stagger` | `number` | 12 | 分段错峰间隔帧数 |
| `growDuration` | `number` | 20 | 单段展开动画帧数 |

## 用法示例

```tsx
<DonutChart
  segments={[
    { label: "已完成", value: 40, color: "#4361ee" },
    { label: "进行中", value: 25, color: "#7209b7" },
  ]}
  title="完成率"
  centerValue={78}
  centerLabel="总进度"
/>
```

## 依赖

`theme/colors`（CHART_COLORS）、`theme/typography`（FONT_FAMILY）

## 迁移说明

- 中心数字由模板硬编码 `78` 改为可配 `centerValue`（默认第一段 value）。
- 移除 `"use client"` 指令、写死的 Inter 字体、外层全屏背景（背景交由调用方控制）。
