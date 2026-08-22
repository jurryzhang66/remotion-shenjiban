# CountdownTimer（倒计时）

> 分类：`text/`（载体维度 · 文字）
> 来源：外部模板收编（RVE `countdown-timer.tsx`，reactvideoeditor.com 免费模板）

## 功能

数字倒计时：每个数字 spring 弹出 + 淡入淡出，最后一位默认应用蓝紫渐变（"GO" 效果）。时长自动按 `numbers.length × secondsPerNumber` 计算。

## Props

| prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `numbers` | `string[]` | `["5","4","3","2","1","GO"]` | 倒计时文案序列 |
| `secondsPerNumber` | `number` | 0.8 | 每个数字停留秒数 |
| `fontSize` | `number` | 160 | 数字字号（px），GO 位自动 ×0.8 |
| `goGradient` | `boolean` | true | 最后一位是否应用渐变 |
| `goGradientColors` | `[string,string]` | `["#3b82f6","#7209b7"]` | 渐变起止色 |
| `color` | `string` | `#fff` | 非渐变位文字颜色 |
| `backgroundColor` | `string` | `#111827` | 背景色 |

## 用法示例

```tsx
<CountdownTimer numbers={["三","二","一","开始！"]} secondsPerNumber={1} />
```

## 依赖

`remotion`（spring/interpolate）、`theme/typography`（FONT_FAMILY）

## 迁移说明

- 文案序列、停留时长、字号、渐变、背景全部参数化（原模板全部写死）。
- 移除 `"use client"` 指令、写死的 Inter 字体。
