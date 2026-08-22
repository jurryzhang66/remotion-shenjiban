# MatrixRain（矩阵雨）

> 分类：`text/`（载体维度 · 文字）
> 来源：外部模板收编（RVE `matrix-rain.tsx`，reactvideoeditor.com 免费模板）

## 功能

黑客帝国风格字符雨：字符列匀速下落、颜色随深度渐隐、蓝色投影光。自动适配任意画布尺寸，适合做背景层。

## Props

| prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `characters` | `string` | 大写字母+数字+符号 | 字符集 |
| `fontSize` | `number` | 25 | 字号，列间距自动 = 字号+4 |
| `color` | `string` | 白 | 字符颜色（透明度随深度渐隐） |
| `glowColor` | `string` | 蓝 `rgba(59,130,246,0.9)` | 投影光色 |
| `backgroundColor` | `string` | 深蓝渐变 | 背景渐变 |

## 用法示例

```tsx
<MatrixRain fontSize={32} characters="01" />
```

## 依赖

`remotion`（random/useCurrentFrame/useVideoConfig）

## 迁移说明

- 字符集、字号、颜色、投影、背景全部参数化（原模板全部写死）。
- 移除 `"use client"` 指令。
- 颜色透明度渐隐改为解析传入的基础色并叠加深度透明度，支持任意颜色 prop。
